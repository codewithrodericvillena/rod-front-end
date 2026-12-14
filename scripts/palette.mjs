// Works out readable shades from one base color. Same math as rod-readable() in rod.scss.
export const INK = '#2c3e50'; // Midnight Blue: the text color
export const SOFT = '#ecf0f1'; // Clouds: background of alternate sections
export const NIGHT = '#16202a'; // page color in dark mode

const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (color, other, percent) => `#${parse(color).map((v, i) => Math.round(v + (parse(other)[i] - v) * (percent / 100)).toString(16).padStart(2, '0')).join('')}`;
const shade = (color, percent) => mix(color, '#000000', percent);
const tint = (color, percent) => mix(color, '#ffffff', percent);

const luminance = (hex) => parse(hex).reduce((sum, value, i) => {
    const v = value / 255;
    return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
}, 0);

export const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
};

export function palette(base) {
    // Darken until text in this color is readable on both light backgrounds.
    let strong = base;
    for (let percent = 5; contrast(SOFT, strong) <= 4.5 && percent <= 100; percent += 5) strong = shade(base, percent);

    // Buttons keep the base color when white or ink text is readable on it.
    const primary = contrast(base, '#ffffff') > 4.5 || contrast(base, INK) > 4.5 ? base : strong;
    const onPrimary = contrast(primary, '#ffffff') > 4.5 ? '#ffffff' : INK;

    return {
        base,
        strong,
        primary,
        'primary-hover': onPrimary === INK ? tint(primary, 15) : shade(primary, 15),
        'on-primary': onPrimary,
        brand: shade(strong, 35), // behind white text on photos
        'night-strong': tint(primary, 60),
        'night-hover': tint(primary, 75),
    };
}
