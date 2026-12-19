const baseUrl = "http://127.0.0.1:8000";

type ContentType = "x-www-form-urlencoded" | "json";

type SearchParams = Record<string, string | number>;

type Headers = {
    Authorization?: `Bearer ${string}`;
    "Content-Type"?: `application/${ContentType}`;
};

type FetcherOptions = {
    path: `/${string}`;
    headers: Headers;
    method: "get" | "post";
    body?: string | URLSearchParams;
    searchParams?: SearchParams;
};

export default async <ResultType = void>({
    path,
    method,
    body,
    headers = {},
    searchParams = {},
}: FetcherOptions): Promise<ResultType> => {
    try {
        const url = new URL(`/api${path}`, baseUrl);

        for (const [param, value] of Object.entries(searchParams)) {
            url.searchParams.append(param, String(value));
        }

        const headersMerged = {
            ...headers,
        };

        const requestInit = {
            credentials: "include",
            method,
            headers: headersMerged,
        } as RequestInit;

        if (body) {
            Object.assign(requestInit, { body });
        }

        const response = await fetch(url.toString(), requestInit);

        if (!response.ok) {
            throw new Error("Сетевая ошибка");
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        throw error;
    }
};
