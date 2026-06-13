import { Config, RouteParam } from 'ziggy-js';

declare global {
    function route(
        name?: string,
        params?: RouteParam | RouteParam[] | Record<string, RouteParam>,
        absolute?: boolean,
        config?: Config
    ): string;
}

export {};
