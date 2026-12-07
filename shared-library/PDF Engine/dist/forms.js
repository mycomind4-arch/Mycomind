import { PDFDocument } from "pdf-lib";
/** Inspect standard AcroForm fields without changing the source document. */
export async function inspectFormFields(bytes) {
    const document = await PDFDocument.load(bytes, { updateMetadata: false });
    return document.getForm().getFields().map((field) => {
        const name = field.getName();
        const kind = field.constructor.name;
        if (kind === "PDFTextField")
            return { name, kind: "text", value: field.getText() ?? "", options: [] };
        if (kind === "PDFCheckBox")
            return { name, kind: "checkbox", value: field.isChecked() ? "true" : "false", options: [] };
        if (kind === "PDFDropdown" || kind === "PDFOptionList")
            return { name, kind: "dropdown", value: (field.getSelected?.() ?? [])[0] ?? "", options: field.getOptions() ?? [] };
        if (kind === "PDFRadioGroup")
            return { name, kind: "radio", value: field.getSelected?.() ?? "", options: field.getOptions() ?? [] };
        return { name, kind: "unsupported", value: "", options: [] };
    });
}
/** Apply supplied values to supported AcroForm fields and return a new PDF byte array. */
export async function fillFormFields(bytes, values) {
    const document = await PDFDocument.load(bytes, { updateMetadata: false });
    const form = document.getForm();
    for (const field of form.getFields()) {
        const name = field.getName();
        const value = values[name];
        if (value === undefined)
            continue;
        const kind = field.constructor.name;
        if (kind === "PDFTextField")
            form.getTextField(name).setText(value);
        else if (kind === "PDFCheckBox")
            value === "true" ? form.getCheckBox(name).check() : form.getCheckBox(name).uncheck();
        else if (kind === "PDFDropdown" || kind === "PDFOptionList") {
            if (value)
                form.getField(name).select(value);
        }
        else if (kind === "PDFRadioGroup") {
            if (value)
                form.getRadioGroup(name).select(value);
        }
    }
    return new Uint8Array(await document.save());
}
//# sourceMappingURL=forms.js.map