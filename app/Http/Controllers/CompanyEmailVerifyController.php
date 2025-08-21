<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;

class CompanyEmailVerifyController extends Controller
{
    public function verify($token)
    {
        $pivot = DB::table('company_user')->where('verification_token', $token)->first();

        if (! $pivot) {
            abort(404, 'Invalid or expired verification link.');
        }

        DB::table('company_user')
            ->where('user_id', $pivot->user_id)
            ->where('company_id', $pivot->company_id)
            ->update([
                'verified_at' => now(),
                'verification_token' => null,
            ]);

        $user = User::find($pivot->user_id);

        $user->update(['status' => true]);

        $resetToken = Password::createToken($user);

        return redirect()->to(url("/reset-password/{$resetToken}?email={$user->email}"));
    }
}
