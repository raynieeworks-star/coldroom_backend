// Sends API responses using the project's standard JSON response envelope.
export function respond(res, status, success, message, data, code) {
    const body = { success: Boolean(success) };

    if (message !== undefined) body.message = message;
    if (data !== undefined) body.data = data;
    if (code !== undefined) body.code = code;

    return res.status(status).json(body);
}