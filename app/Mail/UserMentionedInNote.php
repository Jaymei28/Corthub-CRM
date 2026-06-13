<?php

namespace App\Mail;

use App\Models\Note;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;

class UserMentionedInNote extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(
        public Note $note,
        public User $author
    ) {}

    /**
     * Build the message.
     */
    public function build()
    {
        $notable = $this->note->notable;
        $entityName = $notable ? ($notable->full_name ?? $notable->name ?? 'Record') : 'Record';
        
        return $this->subject("You were mentioned in CorthubCRM")
            ->markdown('emails.user_mentioned', [
                'authorName' => $this->author->full_name,
                'entityName' => $entityName,
                'noteBody' => $this->note->body,
            ]);
    }
}
