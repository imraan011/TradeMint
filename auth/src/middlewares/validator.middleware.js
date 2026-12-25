import { resolveMx } from "dns/promises";
import { body, validationResult } from "express-validator";

/**
 * Verify that an email address belongs to a domain with valid MX records.
 * Skipped in test mode so offline Jest suites using example.com keep passing.
 */
async function verifyEmailDomain(value) {
    if (process.env.NODE_ENV === "test") return true;
    const domain = String(value).split("@")[1];
    if (!domain) throw new Error("email must include a valid domain");

    try {
        const records = await resolveMx(domain);
        const hasValidExchange = records.some((r) => Boolean(r.exchange));
        if (!hasValidExchange) {
            throw new Error("email domain does not accept mail");
        }
        return true;
    } catch (err) {
        // Agar domain exist nahi karta ya MX record missing hai tabhi reject karo; DNS timeout/network error par allow karo
        if (err.code === "ENOTFOUND" || err.code === "ENODATA" || err.message === "email domain does not accept mail") {
            throw new Error("Please use a valid email address with an active mail domain");
        }
        return true;
    }
}

const responseWithValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: {
                message: "Validation errors",
                details: errors.array(),
            },
        });
    }
    next();
};

export const registerUserValidations = [
    body("username")
        .isString()
        .withMessage("username must be a string")
        .notEmpty()
        .withMessage("username is required")
        .isLength({ min: 3 })
        .withMessage("username must be at least 3 characters long"),
    body("email")
        .trim()
        .toLowerCase()
        .isEmail()
        .withMessage("email must be a valid email address")
        .bail()
        .custom(verifyEmailDomain),
    body("password")
        .isLength({ min: 8 })
        .withMessage("password must be at least 8 characters long"),
    body("fullname.firstname")
        .isString()
        .withMessage("fullname.firstname must be a string")
        .notEmpty()
        .withMessage("fullname.firstname is required"),
    body("fullname.lastname")
        .isString()
        .withMessage("fullname.lastname must be a string")
        .notEmpty()
        .withMessage("fullname.lastname is required"),
    body("roles")
        .optional()
        .isIn(["USER", "SELLER"])
        .withMessage("roles must be either 'USER' or 'SELLER'"),

    responseWithValidationErrors,
];

export const loginUserValidations = [
    body("email")
        .optional()
        .trim()
        .toLowerCase()
        .isEmail()
        .withMessage("email must be a valid email address")
        .bail()
        .custom(verifyEmailDomain),
    body("password")
        .isLength({ min: 8 })
        .withMessage("password must be at least 8 characters long"),
    body("username")
        .optional()
        .isString()
        .withMessage("username must be a string")
        .isLength({ min: 3 })
        .withMessage("username must be at least 3 characters long"),

    responseWithValidationErrors,
];

export const addAddressValidations = [
    body("street")
        .isString()
        .withMessage("street must be a string")
        .notEmpty()
        .withMessage("street is required"),
    body("city")
        .isString()
        .withMessage("city must be a string")
        .notEmpty()
        .withMessage("city is required"),
    body("state")
        .isString()
        .withMessage("state must be a string")
        .notEmpty()
        .withMessage("state is required"),
    body("pincode")
        .isString()
        .withMessage("pincode must be a string")
        .matches(/^\d{6}$/)
        .withMessage("pincode must be a 6-digit number"),
    body("country")
        .isString()
        .withMessage("country must be a string")
        .notEmpty()
        .withMessage("country is required"),
    body("phone")
        .isString()
        .withMessage("phone must be a string")
        .matches(/^\d{10}$/)
        .withMessage("phone must be a 10-digit number"),

    responseWithValidationErrors,
];
