# Evidence for ScottRBK/forgetful-ui#28

Synthetic stub data only (loopback dev server, dead proxy default, every API request intercepted, in-frame banner). Captured at the layer head named per frame; before-frames at the parent head. DOM assertions are independent of the pictures.

## checkbox-after-dark.png
- Demonstrates: Dark theme, same screen state
- Pass condition: as captioned; DOM assertions: checkboxesPresent=PASS; singleCheckboxClass=PASS; darkThemeActive=PASS
- md5: `9f4f354830da105fe6260ebb94312bb4`
- Observed: Same unified checkboxes on the dark board; teal checks and dots stay legible, canvas nodes render light on dark.

## checkbox-after-light.png
- Demonstrates: Same overview after this layer, light theme
- Pass condition: as captioned; DOM assertions: checkboxesPresent=PASS; singleCheckboxClass=PASS
- md5: `52dd8e11f9afc2291af4fba65558dd07`
- Observed: All node-type checkboxes now share one teal FilterCheckbox style with a coloured dot beside each label, matching Cross-page.

## checkbox-before-light.png
- Demonstrates: Light graph overview before this layer
- Pass condition: as captioned; DOM assertions: checkboxesPresent=PASS; distinctCheckboxClasses=PASS
- md5: `eb421d45a563fba501e9c9e7585a4e77`
- Observed: NODE TYPES checkboxes are plain blue native boxes with no type dots; the teal Cross-page checkbox above the canvas uses a different style.

## detail-content-context.png
- Demonstrates: Previously bad legibility case: detail fields, light
- Pass condition: as captioned; DOM assertions: contentVisible=PASS; contextVisible=PASS; crossLinkButtonVisible=PASS
- md5: `1f4856a239d1d732e378ce7beb1fc751`
- Observed: Node detail shows CONTENT and CONTEXT fields in dark ink on the light panel, both easily readable; Open in Memories button sits below.

## detail-dark.png
- Demonstrates: Detail fields, dark theme
- Pass condition: as captioned; DOM assertions: contentVisible=PASS; contextVisible=PASS
- md5: `50ed5ef9bc8cf90d32ab46fcc80c9f7b`
- Observed: Same content/context fields legible in dark theme; the three stub nodes overlap at canvas centre so their labels collide (cosmetic, 3-node stub).

## editor-open.png
- Demonstrates: Open editor: fields and Save button against background
- Pass condition: as captioned; DOM assertions: editorOpen=PASS; saveButtonVisible=PASS
- md5: `a5b93291be18420084af2512c1d926dc`
- Observed: Memory editor form open in the detail pane (Title/Content/Context fields above, provenance fields and Save changes/Close buttons visible); list pane scrolled out of view.

## linked-records.png
- Demonstrates: Linked records in detail
- Pass condition: as captioned; DOM assertions: linkedRowVisible=PASS
- md5: `9621830fa5ad9ec3d9d7532e3c598a0e`
- Observed: LINKED MEMORIES section shows Memory #102 with Remove button and link-id input with Review; rendered in the inspector detail.
