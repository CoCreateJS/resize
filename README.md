# CoCreate Resize

Declarative, lightweight, geometry-based resizing for DOM elements. Resize detects pointer proximity to an element's edges and corners without requiring physical handle elements.

## Installation

```sh
npm install @cocreate/resize
```

```html
<script src="https://cdn.CoCreateJS.com/resize/latest/CoCreate-resize.min.js"></script>
```

The following documentation describes the development branch. Published npm and CDN versions may differ.

## Declarative resizing

```html
<div resizable></div>
```

By default, all four edges and four corners are enabled with a 10px interaction threshold. The threshold is measured inward from the element's bounding rectangle in CSS pixels.

### Select boundaries

When any directional attribute is present, only explicitly declared boundaries are enabled. Corners are independent of adjacent edges.

```html
<div resizable resize-right></div>
<div resizable resize-right resize-bottom></div>
<div resizable resize-bottom-right></div>
```

| Attribute | Boundary |
| --- | --- |
| `resizable` | Enable resizing |
| `resize-threshold` | Default threshold for enabled boundaries |
| `resize-top` | Top |
| `resize-right` | Right |
| `resize-bottom` | Bottom |
| `resize-left` | Left |
| `resize-top-left` | Top-left |
| `resize-top-right` | Top-right |
| `resize-bottom-left` | Bottom-left |
| `resize-bottom-right` | Bottom-right |

### Thresholds

```html
<!-- All eight boundaries, 5px -->
<div resizable resize-threshold="5"></div>

<!-- Right edge only, 20px -->
<div resizable resize-right="20"></div>

<!-- Right and bottom-right, independent thresholds -->
<div resizable resize-threshold="10"
    resize-right
    resize-bottom-right="25"></div>
```

Empty directional attributes inherit the global threshold. Missing or invalid positive numeric thresholds fall back to the inherited default. Directional attributes are presence-based; remove an attribute to exclude that boundary when other directional attributes remain. Removing all directional attributes restores all eight boundaries. Enabled corners take precedence over edges.

Resize reads values through `element.getAttribute()`. In environments with CoCreate's operator-aware Element prototype, threshold expressions can therefore be resolved by that prototype without a separate Evaluate dependency in Resize.

## Interaction

Resize uses pointer events and pointer capture, updates the cursor near enabled boundaries, and applies dimensions to the target element. Positioned elements also receive left/top adjustments when resizing from those boundaries. Grid children have basic grid-span resizing support. The `resizing` attribute is present during an active drag.

Elements with `resizable` are initialized automatically, including dynamically inserted elements. Removing the attribute or setting `resizable="false"` disables automatic resizing.

## Automatic height

```html
<textarea height="auto"></textarea>

<select multiple height="auto">
    <option>One</option>
    <option>Two</option>
</select>
```

Textareas adjust their height to their content on initialization and input. Multiple selects adjust their size to the number of options.

## JavaScript API

```js
import resize from "@cocreate/resize";

resize.init();

const element = document.querySelector("#panel");
const context = resize.initElement(element);

// Stop resizing and remove listeners.
context.destroy();
```

- `init({ selector, root })`: initialize matching descendants; defaults to enabled resizable elements in the document.
- `initElement(element)`: initialize one element and return its resize context.
- `autoResizeElement(element)`: update automatic textarea height or multiple-select size.
- `element.resize`: current resize context, including active state, direction and calculated bounds.

## Decorative handles

Physical handles are not required for resizing. Decorative CSS is separate from interaction geometry. The planned optional `resize-handles` class will support square (default), circle and rectangle styles, with rectangle using L-shaped corners and edge bars. These new styles are not yet included in the development CSS.

## Integration

Resize owns resizing geometry and DOM dimension changes. External value propagation belongs to CoCreate Events. Canvas-specific coordinate handling and consumer migrations are separate work.

The current development implementation still requires browser regression validation for responsive grids, automatic-height observation and Editor collaboration. Existing consumers may require migration from the previous child-handle markup.

## Documentation and community

- [Documentation and demo](https://CoCreateJS.com/docs/resize)
- [Releases](https://github.com/CoCreateJS/resize/releases)
- [Issues](https://github.com/CoCreateJS/resize/issues)
- [Pull requests](https://github.com/CoCreateJS/resize/pulls)

## License

[MIT](https://github.com/CoCreateJS/resize/blob/dev/LICENSE)

Maintained by CoCreate.
