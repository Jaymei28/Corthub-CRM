@component('mail::message')
# Hello,

**{{ $authorName }}** mentioned you in a note regarding **{{ $entityName }}**:

@component('mail::panel')
{{ $noteBody }}
@endcomponent

Please click the button below to view the record details.

@component('mail::button', ['url' => url('/dashboard')])
Open Dashboard
@endcomponent

Thanks,<br>
{{ config('app.name') }}
@endcomponent
