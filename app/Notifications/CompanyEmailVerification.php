<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Queue\SerializesModels;

class CompanyEmailVerification extends Notification
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $companyName,
        public string $token,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("Verify Your Email for {$this->companyName}")
            ->greeting("Hi {$notifiable->name},")
            ->line("Please verify your email address for {$this->companyName}.")
            ->action('Verify Email', url("/verify-email/{$this->token}"))
            ->line('If you did not request this, you can safely ignore this email.');
    }
}
