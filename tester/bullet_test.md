# Test Bullet List Indentation

## Level 1 Lists

- Level 1 bullet item 1
- Level 1 bullet item 2
  - Level 2 bullet item 1
  - Level 2 bullet item 2
    - Level 3 bullet item 1
    - Level 3 bullet item 2
- Level 1 bullet item 3

## Numbered Lists

1. First item
2. Second item
   1. Sub-first item
   2. Sub-second item
      1. Sub-sub-first item
      2. Sub-sub-second item
3. Third item

## Mixed Lists

- Main bullet item
  1. Numbered sub-item
  2. Another numbered sub-item
- Another main bullet item
  - Sub-bullet
    1. Numbered sub-sub-item

## Different Bullet Characters

- Asterisk test (* item) - should be converted to dash
- Dash test (- item) - should remain as bullet
* Asterisk as first char - should be converted to dash

## Emphasis and Formatting

- This item has **bold** text
- This item has *italic* text
- This item has [a link](http://example.com)
- This item has `code`