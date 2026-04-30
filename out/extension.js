"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const fs = require("fs");
const path = require("path");
// ── Helpers ────────────────────────────────────────────────────────────────
function getNotesFolder() {
    return (vscode.workspace
        .getConfiguration("simpleNotes")
        .get("folder", "")
        .trim() || null);
}
function sanitize(name) {
    return name.trim().replace(/[<>:"/\\|?*\x00-\x1f]/g, "_");
}
function updateFolderContext() {
    vscode.commands.executeCommand("setContext", "simpleNotes.folderSet", !!getNotesFolder());
}
// ── Tree nodes ─────────────────────────────────────────────────────────────
class FolderNode extends vscode.TreeItem {
    constructor(folderPath, name) {
        super(name, vscode.TreeItemCollapsibleState.Collapsed);
        this.folderPath = folderPath;
        this.kind = "folder";
        this.iconPath = new vscode.ThemeIcon("folder");
        this.contextValue = "folder";
        this.resourceUri = vscode.Uri.file(folderPath);
    }
}
class FileNode extends vscode.TreeItem {
    constructor(filePath, name) {
        super(path.parse(name).name, vscode.TreeItemCollapsibleState.None);
        this.filePath = filePath;
        this.kind = "file";
        this.description = path.parse(name).ext.slice(1); // show extension as faded label
        this.contextValue = name.toLowerCase().endsWith(".md") ? "fileMd" : "file";
        this.resourceUri = vscode.Uri.file(filePath); // drives file icon theme
        this.command = {
            command: "simpleNotes.open",
            title: "Open Note",
            arguments: [filePath],
        };
    }
}
// ── Tree provider ──────────────────────────────────────────────────────────
class NotesProvider {
    constructor() {
        this._change = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._change.event;
    }
    refresh() { this._change.fire(); }
    getTreeItem(e) { return e; }
    getChildren(element) {
        const root = getNotesFolder();
        if (!root)
            return [];
        const dir = element instanceof FolderNode ? element.folderPath : root;
        if (!fs.existsSync(dir)) {
            try {
                fs.mkdirSync(dir, { recursive: true });
            }
            catch {
                return [];
            }
        }
        let entries;
        try {
            entries = fs.readdirSync(dir, { withFileTypes: true });
        }
        catch {
            return [];
        }
        const folders = [];
        const files = [];
        for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
            if (e.name.startsWith("."))
                continue;
            const full = path.join(dir, e.name);
            if (e.isDirectory()) {
                folders.push(new FolderNode(full, e.name));
            }
            else if (e.isFile()) {
                files.push(new FileNode(full, e.name));
            }
        }
        return [...folders, ...files];
    }
}
// ── Commands ───────────────────────────────────────────────────────────────
function openNote(filePath) {
    vscode.workspace
        .openTextDocument(filePath)
        .then((doc) => vscode.window.showTextDocument(doc, { preview: false }));
}
function previewMd(item) {
    vscode.commands.executeCommand("markdown.showPreview", vscode.Uri.file(item.filePath));
}
async function duplicateFile(item) {
    const dir = path.dirname(item.filePath);
    const { name, ext } = path.parse(path.basename(item.filePath));
    let candidate = path.join(dir, `${name} copy${ext}`);
    let n = 2;
    while (fs.existsSync(candidate)) {
        candidate = path.join(dir, `${name} copy ${n}${ext}`);
        n++;
    }
    fs.copyFileSync(item.filePath, candidate);
    provider.refresh();
}
async function moveToFolder(item) {
    const root = getNotesFolder();
    if (!root)
        return;
    const folders = getAllFolders(root);
    const picks = [
        { label: "$(root-folder) Root", targetPath: root },
        ...folders.map((f) => ({
            label: "$(folder) " + path.relative(root, f),
            targetPath: f,
        })),
    ];
    const picked = await vscode.window.showQuickPick(picks, {
        placeHolder: "Move to…",
    });
    if (!picked)
        return;
    const dest = path.join(picked.targetPath, path.basename(item.filePath));
    if (dest === item.filePath)
        return;
    if (fs.existsSync(dest)) {
        vscode.window.showWarningMessage(`"${path.basename(dest)}" already exists in the target folder.`);
        return;
    }
    fs.renameSync(item.filePath, dest);
    provider.refresh();
}
async function exportFile(item) {
    const result = await vscode.window.showSaveDialog({
        defaultUri: vscode.Uri.file(path.join(require("os").homedir(), path.basename(item.filePath))),
        filters: { "All Files": ["*"] },
    });
    if (!result)
        return;
    fs.copyFileSync(item.filePath, result.fsPath);
    vscode.window.showInformationMessage(`Saved to ${result.fsPath}`);
}
function revealInFinder(item) {
    const itemPath = item.kind === "file" ? item.filePath : item.folderPath;
    vscode.commands.executeCommand("revealFileInOS", vscode.Uri.file(itemPath));
}
function copyPath(item) {
    const itemPath = item.kind === "file" ? item.filePath : item.folderPath;
    vscode.env.clipboard.writeText(itemPath).then(() => vscode.window.showInformationMessage("Path copied to clipboard."));
}
// ── Helpers ────────────────────────────────────────────────────────────────
function getAllFolders(rootDir) {
    const result = [];
    function walk(dir) {
        let entries;
        try {
            entries = fs.readdirSync(dir, { withFileTypes: true });
        }
        catch {
            return;
        }
        for (const e of entries) {
            if (e.isDirectory() && !e.name.startsWith(".")) {
                const full = path.join(dir, e.name);
                result.push(full);
                walk(full);
            }
        }
    }
    walk(rootDir);
    return result;
}
async function newNote(item) {
    const root = getNotesFolder();
    if (!root) {
        promptSetFolder();
        return;
    }
    const dir = item?.folderPath ?? root;
    const name = await vscode.window.showInputBox({
        prompt: "File name (include extension: note.md, note.txt, data.csv…)",
        placeHolder: "note.md",
        validateInput: (v) => (v.trim() ? null : "Name cannot be empty"),
    });
    if (!name)
        return;
    const fileName = sanitize(name.includes(".") ? name : name + ".md");
    const filePath = path.join(dir, fileName);
    if (fs.existsSync(filePath)) {
        const open = await vscode.window.showWarningMessage(`"${fileName}" already exists.`, "Open It");
        if (open)
            openNote(filePath);
        return;
    }
    fs.writeFileSync(filePath, "");
    provider.refresh();
    openNote(filePath);
}
async function newFolder(item) {
    const root = getNotesFolder();
    if (!root) {
        promptSetFolder();
        return;
    }
    const dir = item?.folderPath ?? root;
    const name = await vscode.window.showInputBox({
        prompt: "Folder name",
        placeHolder: "My folder",
        validateInput: (v) => (v.trim() ? null : "Name cannot be empty"),
    });
    if (!name)
        return;
    const folderPath = path.join(dir, sanitize(name));
    if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
    }
    provider.refresh();
}
async function renameItem(item) {
    const oldPath = item.kind === "file" ? item.filePath : item.folderPath;
    const oldFullName = path.basename(oldPath);
    const newName = await vscode.window.showInputBox({
        prompt: item.kind === "file" ? "New file name (with extension)" : "New folder name",
        value: oldFullName,
        validateInput: (v) => (v.trim() ? null : "Name cannot be empty"),
    });
    if (!newName || newName.trim() === oldFullName)
        return;
    const newPath = path.join(path.dirname(oldPath), sanitize(newName));
    try {
        fs.renameSync(oldPath, newPath);
        provider.refresh();
    }
    catch (err) {
        vscode.window.showErrorMessage(`Rename failed: ${err instanceof Error ? err.message : String(err)}`);
    }
}
async function deleteItem(item) {
    const itemPath = item.kind === "file" ? item.filePath : item.folderPath;
    const name = path.basename(itemPath);
    const confirm = await vscode.window.showWarningMessage(`Delete "${name}"?`, { modal: true }, "Delete");
    if (confirm !== "Delete")
        return;
    try {
        if (item.kind === "file") {
            fs.unlinkSync(item.filePath);
        }
        else {
            fs.rmSync(item.folderPath, { recursive: true, force: true });
        }
        provider.refresh();
    }
    catch (err) {
        vscode.window.showErrorMessage(`Delete failed: ${err instanceof Error ? err.message : String(err)}`);
    }
}
async function setFolder() {
    const result = await vscode.window.showOpenDialog({
        canSelectFiles: false,
        canSelectFolders: true,
        canSelectMany: false,
        openLabel: "Select Notes Folder",
    });
    if (!result?.[0])
        return;
    await vscode.workspace
        .getConfiguration("simpleNotes")
        .update("folder", result[0].fsPath, vscode.ConfigurationTarget.Global);
    updateFolderContext();
    provider.refresh();
}
function promptSetFolder() {
    vscode.window
        .showInformationMessage("Please set your notes folder first.", "Set Folder")
        .then((a) => { if (a)
        setFolder(); });
}
// ── Module-level provider ref (set during activate) ────────────────────────
let provider;
// ── Activation ─────────────────────────────────────────────────────────────
function activate(context) {
    provider = new NotesProvider();
    updateFolderContext();
    const view = vscode.window.createTreeView("simpleNotes.view", {
        treeDataProvider: provider,
        showCollapseAll: true,
    });
    let watcher;
    function setupWatcher() {
        watcher?.dispose();
        const folder = getNotesFolder();
        if (!folder)
            return;
        if (!fs.existsSync(folder)) {
            try {
                fs.mkdirSync(folder, { recursive: true });
            }
            catch {
                return;
            }
        }
        watcher = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(vscode.Uri.file(folder), "**/*"));
        watcher.onDidCreate(() => provider.refresh());
        watcher.onDidDelete(() => provider.refresh());
        context.subscriptions.push(watcher);
    }
    setupWatcher();
    context.subscriptions.push(view, vscode.commands.registerCommand("simpleNotes.open", openNote), vscode.commands.registerCommand("simpleNotes.newNote", (item) => newNote(item)), vscode.commands.registerCommand("simpleNotes.newFolder", (item) => newFolder(item)), vscode.commands.registerCommand("simpleNotes.rename", (item) => renameItem(item)), vscode.commands.registerCommand("simpleNotes.delete", (item) => deleteItem(item)), vscode.commands.registerCommand("simpleNotes.previewMd", (item) => previewMd(item)), vscode.commands.registerCommand("simpleNotes.duplicate", (item) => duplicateFile(item)), vscode.commands.registerCommand("simpleNotes.moveToFolder", (item) => moveToFolder(item)), vscode.commands.registerCommand("simpleNotes.exportFile", (item) => exportFile(item)), vscode.commands.registerCommand("simpleNotes.revealInFinder", (item) => revealInFinder(item)), vscode.commands.registerCommand("simpleNotes.copyPath", (item) => copyPath(item)), vscode.commands.registerCommand("simpleNotes.refresh", () => provider.refresh()), vscode.commands.registerCommand("simpleNotes.setFolder", setFolder), vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration("simpleNotes.folder")) {
            updateFolderContext();
            setupWatcher();
            provider.refresh();
        }
    }));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map