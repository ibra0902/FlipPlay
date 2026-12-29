<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }

        $email = config('flipplay.creator_email');
        $existing = User::where('email', $email)->first();

        if ($existing) {
            if ($existing->role !== 'creator') {
                throw new RuntimeException('Email creator sudah dipakai user biasa. Ganti FLIPPLAY_CREATOR_EMAIL.');
            }

            return;
        }

        $creator = new User([
            'name' => 'Creator FlipPlay',
            'email' => $email,
            'password' => config('flipplay.creator_password'),
        ]);
        $creator->role = 'creator';
        $creator->save();
    }
}
