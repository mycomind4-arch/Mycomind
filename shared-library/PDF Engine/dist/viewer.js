import * as pdfjs from "pdfjs-dist";
import { PDFViewer, EventBus, PDFLinkService, PDFFindController, LinkTarget } from "pdfjs-dist/web/pdf_viewer.mjs";
const TOOL_MODE = {
    select: pdfjs.AnnotationEditorType.NONE,
    highlight: pdfjs.AnnotationEditorType.HIGHLIGHT,
    text: pdfjs.AnnotationEditorType.FREETEXT,
    ink: pdfjs.AnnotationEditorType.INK,
    stamp: pdfjs.AnnotationEditorType.STAMP,
};
/** Mount Mozilla PDF.js's native viewer and annotation editor without coupling it to a UI framework. */
export async function mountPdfViewer(options) {
    pdfjs.GlobalWorkerOptions.workerSrc = options.workerSrc;
    const eventBus = new EventBus();
    const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK });
    const findController = new PDFFindController({ eventBus, linkService });
    const viewer = new PDFViewer({
        container: options.container,
        viewer: options.viewerElement,
        eventBus,
        linkService,
        findController,
        textLayerMode: 1,
        annotationMode: pdfjs.AnnotationMode.ENABLE_FORMS,
        annotationEditorMode: pdfjs.AnnotationEditorType.NONE,
        enablePrintAutoRotate: true,
        imageResourcesPath: options.assetsBaseUrl ? `${options.assetsBaseUrl.replace(/\/$/, "")}/images/` : undefined,
    });
    linkService.setViewer(viewer);
    let uiManager = null;
    let selectedTool = "select";
    let pendingStampPicker = false;
    let currentQuery = "";
    let destroyed = false;
    function createStampPicker() {
        pendingStampPicker = false;
        eventBus.dispatch("switchannotationeditorparams", {
            source: viewer,
            type: pdfjs.AnnotationEditorParamsType.CREATE,
            value: null,
        });
    }
    function setTool(tool) {
        selectedTool = tool;
        if (!uiManager || destroyed)
            return;
        try {
            const alreadyStamp = tool === "stamp" &&
                viewer.annotationEditorMode === pdfjs.AnnotationEditorType.STAMP;
            if (tool === "stamp")
                pendingStampPicker = !alreadyStamp;
            viewer.annotationEditorMode = { mode: TOOL_MODE[tool] };
            if (alreadyStamp)
                createStampPicker();
        }
        catch (error) {
            options.onError?.(error instanceof Error ? error : new Error("Could not switch annotation tool."));
        }
    }
    eventBus.on("annotationeditoruimanager", ({ uiManager: manager }) => {
        uiManager = manager;
        setTool(selectedTool);
    });
    eventBus.on("annotationeditormodechanged", ({ mode }) => {
        if (mode === pdfjs.AnnotationEditorType.STAMP && pendingStampPicker)
            createStampPicker();
    });
    eventBus.on("updatefindmatchescount", ({ matchesCount }) => options.onSearchResults?.(matchesCount));
    const assets = options.assetsBaseUrl ? `${options.assetsBaseUrl.replace(/\/$/, "")}/` : undefined;
    const task = pdfjs.getDocument({
        data: new Uint8Array(options.bytes),
        enableXfa: false,
        cMapUrl: assets ? `${assets}cmaps/` : undefined,
        standardFontDataUrl: assets ? `${assets}standard_fonts/` : undefined,
        wasmUrl: assets ? `${assets}wasm/` : undefined,
        iccUrl: assets ? `${assets}iccs/` : undefined,
    });
    try {
        const document = await task.promise;
        if (destroyed) {
            await task.destroy();
            throw new Error("PDF viewer was closed while loading.");
        }
        viewer.setDocument(document);
        linkService.setDocument(document, null);
        viewer.currentScaleValue = "page-width";
        document.annotationStorage.onSetModified = () => options.onChange?.();
        return {
            pageCount: document.numPages,
            setTool,
            undo: () => uiManager?.undo?.(),
            redo: () => uiManager?.redo?.(),
            find: (query, settings = {}) => {
                currentQuery = query;
                eventBus.dispatch("find", {
                    source: viewer, type: "", query,
                    caseSensitive: settings.caseSensitive ?? false,
                    entireWord: settings.entireWord ?? false,
                    highlightAll: settings.highlightAll ?? true,
                    findPrevious: false, matchDiacritics: false,
                });
            },
            findNext: (backward = false) => {
                if (!currentQuery)
                    return;
                eventBus.dispatch("find", {
                    source: viewer, type: "again", query: currentQuery,
                    caseSensitive: false, entireWord: false, highlightAll: true,
                    findPrevious: backward, matchDiacritics: false,
                });
            },
            save: async () => {
                uiManager?.commitOrRemove?.();
                return document.annotationStorage.size > 0 ? document.saveDocument() : document.getData();
            },
            destroy: async () => {
                if (destroyed)
                    return;
                destroyed = true;
                viewer.setDocument(null);
                linkService.setDocument(null);
                await task.destroy();
            },
        };
    }
    catch (error) {
        await task.destroy().catch(() => { });
        throw error;
    }
}
//# sourceMappingURL=viewer.js.map