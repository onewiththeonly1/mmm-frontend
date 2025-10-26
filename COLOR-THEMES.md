# Color Theme Options

Here are 10 modern color themes to choose from. Update `tailwind.config.js` to switch themes.

---

## **Current Theme: Spotify Green (Default)**
```javascript
colors: {
  primary: '#1DB954',      // Spotify green
  secondary: '#191414',
  dark: '#121212',
  'dark-elevated': '#282828',
}
```
**Vibe:** Classic, energetic, music-focused

---

## **Theme 1: Purple Haze**
```javascript
colors: {
  primary: '#8B5CF6',      // Vibrant purple
  secondary: '#1E1B4B',    // Deep indigo
  dark: '#0F172A',         // Slate black
  'dark-elevated': '#1E293B',
}
```
**Vibe:** Dreamy, creative, modern
**Best for:** Electronic, chill music

---

## **Theme 2: Sunset Orange**
```javascript
colors: {
  primary: '#F97316',      // Vibrant orange
  secondary: '#1C1917',    // Warm black
  dark: '#0C0A09',         
  'dark-elevated': '#292524',
}
```
**Vibe:** Warm, energetic, retro
**Best for:** Rock, indie music

---

## **Theme 3: Ocean Blue**
```javascript
colors: {
  primary: '#06B6D4',      // Cyan blue
  secondary: '#0C4A6E',    // Deep blue
  dark: '#082F49',         
  'dark-elevated': '#0E7490',
}
```
**Vibe:** Calm, professional, clean
**Best for:** Ambient, classical music

---

## **Theme 4: Rose Pink**
```javascript
colors: {
  primary: '#F43F5E',      // Rose red
  secondary: '#1F1326',    // Dark purple
  dark: '#0A0118',         
  'dark-elevated': '#2D1B3D',
}
```
**Vibe:** Romantic, bold, modern
**Best for:** Pop, R&B music

---

## **Theme 5: Neon Mint**
```javascript
colors: {
  primary: '#10B981',      // Emerald green
  secondary: '#064E3B',    // Forest green
  dark: '#022C22',         
  'dark-elevated': '#065F46',
}
```
**Vibe:** Fresh, modern, tech
**Best for:** Electronic, synthwave

---

## **Theme 6: Royal Purple**
```javascript
colors: {
  primary: '#A855F7',      // Purple
  secondary: '#581C87',    // Deep purple
  dark: '#3B0764',         
  'dark-elevated': '#6B21A8',
}
```
**Vibe:** Luxurious, sophisticated
**Best for:** Jazz, classical

---

## **Theme 7: Fire Red**
```javascript
colors: {
  primary: '#EF4444',      // Bright red
  secondary: '#7F1D1D',    // Dark red
  dark: '#450A0A',         
  'dark-elevated': '#991B1B',
}
```
**Vibe:** Intense, passionate, bold
**Best for:** Rock, metal, hip-hop

---

## **Theme 8: Arctic Blue**
```javascript
colors: {
  primary: '#3B82F6',      // Blue
  secondary: '#1E3A8A',    // Navy
  dark: '#0C1844',         
  'dark-elevated': '#1E40AF',
}
```
**Vibe:** Cool, professional, tech
**Best for:** All genres

---

## **Theme 9: Gold Luxury**
```javascript
colors: {
  primary: '#F59E0B',      // Amber/gold
  secondary: '#78350F',    // Bronze
  dark: '#1C0A00',         
  'dark-elevated': '#92400E',
}
```
**Vibe:** Premium, warm, elegant
**Best for:** Jazz, soul, classical

---

## **Theme 10: Teal Modern**
```javascript
colors: {
  primary: '#14B8A6',      // Teal
  secondary: '#134E4A',    // Dark teal
  dark: '#042F2E',         
  'dark-elevated': '#0F766E',
}
```
**Vibe:** Modern, balanced, fresh
**Best for:** All genres

---

## **How to Change Theme**

1. Open `tailwind.config.js`
2. Find the `colors` object in `theme.extend`
3. Replace with your chosen theme colors
4. Save the file
5. Restart dev server: `npm run dev`

## **Custom Theme Generator**

Want a custom theme? Use this pattern:
```javascript
colors: {
  primary: '#YOUR_ACCENT_COLOR',    // Main interactive color
  secondary: '#DARK_VARIANT',       // Headers, emphasis
  dark: '#DARKEST_BACKGROUND',      // Main background
  'dark-elevated': '#CARD_BACKGROUND', // Cards, modals
}
```

**Tips:**
- `primary` should have good contrast with `dark`
- `dark-elevated` should be slightly lighter than `dark`
- Test with accessibility tools for WCAG compliance