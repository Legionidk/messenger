const baseUrl = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

type SearchParams = Record<string, string | number>;

type FetcherOptions = {
    path: `/${string}`;
    method: "get" | "post";
    headers?: HeadersInit;
    body?: BodyInit | null;
    searchParams?: SearchParams;
};

export class ApiError extends Error {
    public readonly status: number;
    public readonly detail?: unknown;
    
    constructor(
        message: string,
        status: number,
        detail?: unknown,
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.detail = detail;
    }
}

export default async function fetcher<ResultType = void>({
    path,
    method,
    body,
    headers = {},
    searchParams = {},
}: FetcherOptions): Promise<ResultType> {
    const url = new URL(path, baseUrl);

    for (const [param, value] of Object.entries(searchParams)) {
        url.searchParams.set(param, String(value));
    }

    const requestedHeaders = new Headers(headers);

    if (body && !requestedHeaders.has("Content-Type")) {
        requestedHeaders.set("Content-Type", "application/json");
    }

    let response: Response;

    try {
        response = await fetch(url, {
            method: method.toUpperCase(),
            headers: requestedHeaders,
            body,
        });
    } catch (error) {
        throw new ApiError(
            error instanceof Error
                ? error.message
                : "Не удалось подключиться к серверу",
            0,
        );
    }

    const contentType = response.headers.get("content-type");
    const isJson = contentType?.includes("application/json");

    const responseData = isJson
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const detail = 
            typeof responseData === "object" && responseData !== null
                ? responseData.detail
                : responseData;

        const message =
            typeof detail === "string"
                ? detail
                : `Ошибка сервера (${response.status})`;

        throw new ApiError(message, response.status, detail);
    }

    return responseData as ResultType;
}
