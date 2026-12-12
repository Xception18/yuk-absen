# Riwayat Layout Changes - Match Naradaya

## Changes Made (2026-12-10)

### CSS Updates

#### 1. Header Section
**Before:**
```css
.htop { margin-bottom: 8px; }
.lbar { width: 3px; height: 28px; background: white; }
.ltxt { font-size: 15px; line-height: 1; }
.lsub { font-size: 9px; font-weight: 600; letter-spacing: 1px; }
.uname { font-size: 16px; margin-top: 8px; }
```

**After (Naradaya Match):**
```css
.htop { margin-bottom: 12px; padding-bottom: 10px; border-bottom: 0.5px solid rgba(255,255,255,0.14); }
.lbar { width: 4px; height: 24px; background: rgb(255, 138, 138); }
.ltxt { font-size: 14px; line-height: 1.1; letter-spacing: 0.4px; }
.lsub { font-size: 8px; font-weight: 500; letter-spacing: 1.2px; }
.uname { font-size: 18px; margin-top: 2px; }
```

#### 2. Filter Section
**Before:**
```css
.rw-filter { background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; margin-bottom: 12px; }
.rw-field label { text-transform: uppercase; }
```

**After:**
```css
.rw-filter { display: flex; gap: 10px; margin-bottom: 14px; }
.rw-field { flex: 1; min-width: 0; }
.rw-field label { font-size: 10px; letter-spacing: 0.3px; }
```
*Removed: background, border, padding from filter wrapper*

#### 3. Profile Section (Sticky)
**Before:**
```css
.rw-tetap { background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; margin-bottom: 12px; }
.rw-profil { grid-template-columns: 1fr 1fr; gap: 12px 16px; margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid var(--border-subtle); }
.rw-profil-val { font-size: 13px; font-weight: 600; }
```

**After:**
```css
.rw-tetap { position: sticky; top: -16px; z-index: 2; background: var(--bg-main); flex-direction: column; gap: 10px; margin: -16px -16px 0; padding: 20px 16px 8px; }
.rw-profil { background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 12px; grid-template-columns: 0.8fr 1.4fr 1fr 1fr; gap: 8px; padding: 12px 14px; }
.rw-profil-kol { min-width: 0; }
.rw-profil-lbl { margin-bottom: 3px; }
.rw-profil-val { font-size: 12px; font-weight: 700; line-height: 1.3; overflow-wrap: anywhere; }
```
*Key: Sticky positioning, 4-column grid, background moved from wrapper to profil card*

#### 4. Statistics Cards
**Before:**
```css
.rw-ringkas { gap: 12px; }
.rw-stat { flex: 1; text-align: center; }
.rw-stat-nilai { font-size: 24px; color: var(--red-primary); line-height: 1; margin-bottom: 4px; }
.rw-stat-label { font-size: 10px; font-weight: 600; }
```

**After:**
```css
.rw-ringkas { gap: 8px; }
.rw-stat { background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 12px; flex: 1; text-align: center; padding: 11px 8px; }
.rw-stat-nilai { font-size: 20px; color: var(--text-main); font-variant-numeric: tabular-nums; }
.rw-stat-label { font-size: 10.5px; margin-top: 2px; }
```
*Key: Stats now have card background, changed color from red to text-main, tabular-nums for alignment*

#### 5. List Items
**Before:**
```css
.rw-item-tanggal { font-size: 12px; font-weight: 700; margin-bottom: 8px; }
.rw-item-jam { gap: 16px; margin-bottom: 8px; }
.rw-jam-lbl { font-size: 11px; font-weight: 600; }
.rw-jam-val { font-size: 13px; }
.rw-item-alamat { font-size: 11px; line-height: 1.4; padding-left: 21px; }
```

**After:**
```css
.rw-item-tanggal { font-size: 13.5px; font-weight: 600; margin-bottom: 9px; }
.rw-item-jam { gap: 10px; }
.rw-jam { flex: 1; min-width: 0; }
.rw-jam-lbl { font-size: 11.5px; }
.rw-jam-val { font-size: 14px; margin-left: auto; font-variant-numeric: tabular-nums; }
.rw-item-alamat { font-size: 11.5px; border-top: 1px solid var(--border-subtle); margin-top: 8px; padding-top: 8px; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
```
*Key: Alamat now has border-top separator, ellipsis overflow, jam-val uses margin-left: auto*

#### 6. Bottom Navigation
**Before:**
```css
.bottom-nav { justify-content: space-around; }
.nav-item { flex: 1; flex-direction: column; gap: 4px; padding: 6px; }
.nav-item.active { color: var(--red-primary); }
.nav-item svg { width: 24px; height: 24px; }
.nav-label { font-size: 10px; font-weight: 600; }
```

**After:**
```css
.bnav { border-top: 0.5px solid var(--border-subtle); padding: 8px 0 calc(10px + env(safe-area-inset-bottom)); justify-content: center; }
.bnav.single { justify-content: center; }
.ni { flex-direction: row; flex: 0 0 auto; gap: 8px; }
.ni.a { color: var(--red-primary); }
.ni svg { width: 20px; height: 20px; }
.nl { font-size: 14px; }
.ni.a .nl { font-weight: 600; }
```
*Key: Single nav item (riwayat only), horizontal layout, larger text*

### HTML Structure Changes

#### Bottom Navigation
**Before:**
```html
<nav class="bottom-nav">
  <a href="/jadwal.html" class="nav-item">...</a>
  <a href="/absen.html" class="nav-item">...</a>
  <a href="/riwayat.html" class="nav-item active">...</a>
</nav>
```

**After:**
```html
<nav class="bnav single">
  <a href="/riwayat.html" class="ni a">
    <svg>...</svg>
    <span class="nl">Riwayat Kehadiran</span>
  </a>
</nav>
```

## Visual Changes Summary

1. **Header**: Thinner logo bar (4px), smaller font sizes, bottom border on htop
2. **Filter**: No card background, inline layout
3. **Profile**: Sticky positioning, 4-column grid (was 2x2), individual card styling
4. **Stats**: Individual cards with borders (was borderless), black text (was red)
5. **Items**: Border-top separator for alamat, tabular numbers, ellipsis overflow
6. **Nav**: Single horizontal item (was 3 vertical items)

## Design Philosophy

Naradaya uses:
- **Cleaner separation**: Border-top dividers instead of spacing
- **Sticky header**: Profile info stays visible while scrolling
- **Tabular numbers**: For time alignment (`font-variant-numeric: tabular-nums`)
- **Overflow handling**: Text ellipsis for long addresses
- **Card-based**: Individual cards for stats (not flat layout)
- **Minimal nav**: Single focused action per page

## Browser Compatibility

All changes use standard CSS:
- `position: sticky` - supported IE11+
- `font-variant-numeric` - supported Chrome 52+, Firefox 34+
- `text-overflow: ellipsis` - universal support
- `env(safe-area-inset-bottom)` - iOS notch support

## Files Modified

- `public/riwayat.html` - 142 lines changed (CSS + HTML structure)
- `public/riwayat.js` - No changes (icons already match)

## Testing Checklist

- [ ] Header sticky behavior on scroll
- [ ] Profile 4-column grid responsive
- [ ] Stats cards border visibility
- [ ] Alamat overflow ellipsis
- [ ] Single nav item centered
- [ ] Date filter still functional
- [ ] API data rendering
