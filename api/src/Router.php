<?php

declare(strict_types=1);

namespace NeBilaga;

use Closure;

final class Router
{
    /** @var array<string, array<string, Closure>> */
    private array $routes = [];


    public function get(string $path, Closure $handler): self
    {
        $this->routes['GET'][$path] = $handler;
        return $this;
    }


    public function post(string $path, Closure $handler): self
    {
        $this->routes['POST'][$path] = $handler;
        return $this;
    }


    public function dispatch(string $method, string $uri): mixed
    {
        $uri = $uri !== '/' ? rtrim($uri, '/') : $uri;

        if (!isset($this->routes[$method][$uri])) {
            http_response_code(404);
            return [
                'error' => true,
                'message' => 'Route not found'
            ];
        }

        return $this->routes[$method][$uri]();
    }
}


