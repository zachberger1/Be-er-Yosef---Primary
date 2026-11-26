import type { Config } from 'tailwindcss';
const config: Config = { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { brand: { navy:'#14283E', blue:'#164A87', bright:'#287DC1', sky:'#69BCE7', ice:'#EAF4FB', off:'#F7F9FC' } }, fontFamily: { sans:['Arial','Helvetica','sans-serif'] } } }, plugins: [] };
export default config;
