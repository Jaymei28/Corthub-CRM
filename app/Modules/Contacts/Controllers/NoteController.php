<?php

namespace App\Modules\Contacts\Controllers;

use App\Models\Note;
use App\Models\User;
use App\Mail\UserMentionedInNote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;

class NoteController extends Controller
{
    /**
     * Store a newly created note.
     */
    public function store(Request $request): RedirectResponse
    {
        $tenant = app('current.tenant');

        $validated = $request->validate([
            'body' => ['required', 'string'],
            'notable_id' => ['required', 'uuid'],
            'notable_type' => ['required', 'string', 'in:App\\Models\\Contact,App\\Models\\Company'],
        ]);

        // Resolve notable entity
        $notableClass = $validated['notable_type'];
        $notable = $notableClass::findOrFail($validated['notable_id']);

        if ($notable->tenant_id !== $tenant->id) {
            abort(403);
        }

        // Create the note
        $note = Note::create([
            'tenant_id' => $tenant->id,
            'user_id' => Auth::id(),
            'body' => $validated['body'],
            'notable_id' => $validated['notable_id'],
            'notable_type' => $validated['notable_type'],
            'is_pinned' => false,
            'mentions' => [],
        ]);

        // Log an activity for adding the note
        $notable->activities()->create([
            'tenant_id' => $tenant->id,
            'user_id' => Auth::id(),
            'type' => 'note_added',
            'subject' => 'Note added',
            'body' => mb_strimwidth($note->body, 0, 100, '...'),
        ]);

        // Parse mentions
        $mentions = [];
        if (preg_match_all('/@([a-zA-Z0-9\._\-]+)/', $validated['body'], $matches)) {
            foreach (array_unique($matches[1]) as $match) {
                $parts = explode('.', $match);
                $firstName = $parts[0] ?? '';
                $lastName = $parts[1] ?? '';

                $query = User::where('tenant_id', $tenant->id);

                if ($lastName) {
                    $query->where('first_name', 'ilike', $firstName)
                          ->where('last_name', 'ilike', $lastName);
                } else {
                    $query->where(function ($q) use ($firstName) {
                        $q->where('first_name', 'ilike', $firstName)
                          ->orWhere('last_name', 'ilike', $firstName)
                          ->orWhere('email', 'like', $firstName . '%');
                    });
                }

                $user = $query->first();

                if ($user && $user->id !== Auth::id()) {
                    $mentions[] = [
                        'user_id' => $user->id,
                        'name' => $user->full_name,
                    ];
                    
                    // Send email notification
                    Mail::to($user->email)->send(new UserMentionedInNote($note, Auth::user()));
                }
            }
        }

        if (!empty($mentions)) {
            $note->update(['mentions' => $mentions]);
        }

        return redirect()->back()->with('success', 'Note added successfully.');
    }

    /**
     * Toggle the pinned status of a note.
     */
    public function togglePin(Note $note): RedirectResponse
    {
        $tenant = app('current.tenant');
        if ($note->tenant_id !== $tenant->id) {
            abort(403);
        }

        $note->update([
            'is_pinned' => !$note->is_pinned,
        ]);

        return redirect()->back()->with('success', 'Note pin toggled.');
    }

    /**
     * Remove the specified note.
     */
    public function destroy(Note $note): RedirectResponse
    {
        $tenant = app('current.tenant');
        if ($note->tenant_id !== $tenant->id) {
            abort(403);
        }

        $note->delete();

        return redirect()->back()->with('success', 'Note deleted successfully.');
    }
}
