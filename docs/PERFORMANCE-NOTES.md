# Performance evidence

[Performance panel screenshot](performance.png) | [Chromium trace](planner-trace.json.gz) | [Earlier render measurements](render-measurements.json)

The screenshot shows the captured trace opened in Microsoft Edge DevTools. To inspect it in Chrome or Edge, open DevTools, select Performance and use Load trace to open the compressed JSON. The recording contains user timing marks for Load 520, Scroll, Edit, Save, Search and Clear.

## Analysis

The production preview started with the sample itinerary. The recording covers a reset to 520 activities, a scroll to the middle of the first column, opening an edit form, saving a new title and searching for it. Clearing the search brought back the full board. The recording includes pauses between actions and time waiting for the mock server. Its total duration would be a poor estimate of rendering time.

Earlier Edge function coverage measurements from Phase 14 help explain what happens during an edit. Five columns initially mounted 20 cards for 520 stored activities. Saving one edited activity called the card function once and the column function once during the measured update. An early reorder called the card function 24 times. After keeping the destination options stable across day version changes, a repeat reorder called it four times.

The fixed row height makes the scroll calculation simple. It also limits the space available for long titles and tags, so the detail dialog remains important. The board still filters the complete activity list and calculates full totals. Virtualization mainly reduces the number of mounted elements and the work needed to lay them out.

The earlier JSON records individual observations across development builds. Its frame timings include scheduling delays and are separate from the final trace. No React Profiler export was used.
