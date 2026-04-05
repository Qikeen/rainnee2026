// Global reactive state shared across the app

export const theme = $state({
    tint: null as string | null
});

export const appState = $state({
    loaderDone: false,
    scrollHintVisible: false
});
