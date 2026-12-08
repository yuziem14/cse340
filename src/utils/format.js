/**
 * Formats a date value (string, Date, or ISO timestamp) into a long,
 * user-friendly US-English format. Example: "March 14, 2026".
 */
const formatDate = (value) => {
    return new Date(value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

export { formatDate };
