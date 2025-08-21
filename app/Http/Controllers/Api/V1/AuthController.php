<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class AuthController extends Controller
{
    /**
     * @OA\Post(
     *     path="/login",
     *     summary="Login user",
     *     description="Authenticate a user with email and password and get an API token",
     *     tags={"Authentication"},
     *     @OA\RequestBody(
     *          required=true,
     *          @OA\JsonContent(
     *              required={"email","password"},
     *              @OA\Property(property="email", type="string", format="email", example="user@example.com"),
     *              @OA\Property(property="password", type="string", format="password", example="secret123")
     *          )
     *     ),
     *     @OA\Response(
     *          response=200,
     *          description="Successful login",
     *          @OA\JsonContent(
     *              @OA\Property(property="token", type="string", example="1|abcd1234token")
     *          )
     *     ),
     *     @OA\Response(
     *          response=401,
     *          description="Invalid credentials"
     *     )
     * )
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $request->authenticate();

        return response()->json(['token' => $request->user()->createToken("API TOKEN")->plainTextToken]);
    }

    /**
     * @OA\Post(
     *     path="/register",
     *     summary="Register new user",
     *     description="Create a new user and company, then return API token",
     *     tags={"Authentication"},
     *     @OA\RequestBody(
     *          required=true,
     *          @OA\JsonContent(
     *              required={"name","email","password"},
     *              @OA\Property(property="name", type="string", example="John Doe"),
     *              @OA\Property(property="email", type="string", format="email", example="john@example.com"),
     *              @OA\Property(property="password", type="string", format="password", example="secret123"),
     *              @OA\Property(property="password_confirmation", type="string", format="password", example="secret123")
     *          )
     *     ),
     *     @OA\Response(
     *          response=201,
     *          description="User registered successfully",
     *          @OA\JsonContent(
     *              @OA\Property(property="token", type="string", example="1|abcd1234token")
     *          )
     *     ),
     *     @OA\Response(
     *          response=422,
     *          description="Validation failed"
     *     )
     * )
     */
    public function register(Request $request)
    {
        $request->validate(RegisteredUserController::validationRules());

        $user = RegisteredUserController::createUserAndCompany($request);

//        event(new Registered($user));

        return response()->json(['token' => $user->createToken("API TOKEN")->plainTextToken]);
    }

    /**
     * @OA\Post(
     *     path="/logout",
     *     summary="Logout user",
     *     description="Revoke current user's API token",
     *     security={{"sanctum":{}}},
     *     tags={"Authentication"},
     *     @OA\Response(
     *          response=200,
     *          description="Successful logout",
     *          @OA\JsonContent(
     *              @OA\Property(property="message", type="string", example="User logout successfully")
     *          )
     *     ),
     *     @OA\Response(
     *          response=401,
     *          description="Unauthorized"
     *     )
     * )
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        session()->invalidate();
        session()->regenerateToken();

        return response()->json([
            'message' => 'User logout successfully'
        ]);
    }
}
