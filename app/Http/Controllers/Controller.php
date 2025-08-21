<?php

namespace App\Http\Controllers;

/**
 * @OA\Info(
 *     version="1.0.0",
 *     title="FDR API Documentation",
 *     description="API documentation for the FDR project"
 * )
 *
 * @OA\SecurityScheme(
 *      securityScheme="sanctum",
 *      type="http",
 *      scheme="bearer",
 *      bearerFormat="JWT",
 *      description="Use a bearer token (generated via Sanctum) to access the API"
 *  )
 *
 * @OA\Server(
 *     url="https://fdr.test/api/v1",
 *     description="Local server"
 * )*
 *
 * @OA\Server(
 *     url="https://fdrdev.3linx.io/api/v1",
 *     description="Staging server"
 * )
 */
abstract class Controller
{
    //
}
