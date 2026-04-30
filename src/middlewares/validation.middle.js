export const Validation = (schema) => {
    return (req, res, next) => {
        const data = { ...req.body, ...req.params, ...req.query };

        const result = schema.validate(data, { abortEarly: false });

        if (result.error) {
            const errorMessages = result.error.details.map((obj) => obj.message);
            return res.status(400).json({ message: "Validation error", errors: errorMessages });
        }
        return next();
    };
};
