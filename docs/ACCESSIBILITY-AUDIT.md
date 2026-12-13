# Accessibility audit

[Download the axe-core results for all nine states](axe-results.json)

The production preview ran in headless Microsoft Edge at 1440 x 1500 CSS pixels. The test injected the development copy of axe-core 4.14.1 into the page and ran axe.run on the document after each interaction. The JSON includes the engine version, environment, timestamp and rule results for each state.

| State | Rules passed | Violations | Incomplete |
| --- | ---: | ---: | ---: |
| Light | 40 | 0 | 0 |
| Dark | 40 | 0 | 0 |
| Invalid Quick Add form | 23 | 0 | 0 |
| Activity details | 19 | 0 | 0 |
| Delete confirmation | 17 | 0 | 0 |
| HTTP 409 comparison | 22 | 0 | 0 |
| 520 activities, Dark | 42 | 0 | 0 |
| 520 activities, Light | 42 | 0 | 0 |
| Metro search with Transit selected | 42 | 0 | 0 |

No critical or serious violations were reported. The dialog tests also used Shift+Tab, Tab and Escape. Focus wrapped within the dialogs and returned to surviving controls. Dismissing the comparison preserved the unresolved conflict.

To repeat an audit, run the production preview, open the desired state and paste the contents of node_modules/axe-core/axe.min.js into the DevTools console. Then run the following to copy the result.

```js
copy(JSON.stringify(await axe.run(document), null, 2))
```

Automated checks cover the mounted elements at the tested viewport. Review the experience with a screen reader, increased zoom and keyboard navigation before making a full WCAG conformance claim.
