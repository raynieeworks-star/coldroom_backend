// Restricts access to users with one of the allowed roles.
// USAGE: authorize('admin', 'editor')
//MUST be used after the auth middleware to ensure req.user is populated

export function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
                code: 'UNAUTHORIZED',
            });
        }

        const roles = Array.isArray(req.user.roles)
            ? req.user.roles
            : [req.user.role];

        if (
            allowedRoles.length === 0 ||
            roles.some(role => allowedRoles.includes(role))
        ) {
            return next();
        }

        return res.status(403).json({
            success: false,
            message: 'You do not have permission to perform this action',
            code: 'FORBIDDEN',
        });
    };
}

export default authorize;