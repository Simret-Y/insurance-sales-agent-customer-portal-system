/**
 * Formats a number into a shorter string using K (thousands) and M (millions).
 * @param {number} num - The number to format
 * @param {number} digits - Number of decimal places
 * @returns {string}
 */
export const formatCompactNumber = (num, digits = 1) => {
    if (!num && num !== 0) return '0';

    const lookup = [
        { value: 1, symbol: "" },
        { value: 1e3, symbol: "K" },
        { value: 1e6, symbol: "M" },
        { value: 1e9, symbol: "B" },
        { value: 1e12, symbol: "T" }
    ];

    const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
    const item = lookup.slice().reverse().find((item) => {
        return num >= item.value;
    });

    return item
        ? (num / item.value).toFixed(digits).replace(rx, "$1") + item.symbol
        : num.toString();
};

/**
 * Specifically format Birr amounts using compact notation.
 * @param {number} amount 
 * @returns {string}
 */
export const formatBirrCompact = (amount) => {
    return `${formatCompactNumber(amount)} Birr`;
};
