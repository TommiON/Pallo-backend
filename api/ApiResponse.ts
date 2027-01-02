import { ApiError } from "./ApiError";

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    errors?: ApiError[];
}

export const sendSuccessResponse = <T>(data: T): ApiResponse<T> => {
    return {
        success: true,
        data,
    };
}

export const sendErrorResponse = (errorMessages: ApiError[]): ApiResponse<never> => {
    return {
        success: false,
        errors: errorMessages,
    };
}