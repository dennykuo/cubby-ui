/**
 * Simple 模式的元件：`<tag class="基礎 class + 使用者 class" 靜態屬性 {...rest}><slot /></tag>`，沒有 props。
 */
import { simple } from "@/spec/runtime";

export const Accordion = simple("Accordion", "accordion", "cu-accordion");
export const AccordionContent = simple("AccordionContent", "accordion.content", "cu-accordion-content");
export const AccordionItem = simple("AccordionItem", "accordion.item", "cu-accordion-item", "details");
export const AlertDescription = simple("AlertDescription", "alert.description", "cu-alert-description");
export const AlertDialogDescription = simple(
  "AlertDialogDescription",
  "alert-dialog.description",
  "cu-alert-dialog-description",
  "p",
);
export const AlertDialogFooter = simple("AlertDialogFooter", "alert-dialog.footer", "cu-alert-dialog-footer");
export const AlertDialogHeader = simple("AlertDialogHeader", "alert-dialog.header", "cu-alert-dialog-header");
export const AlertDialogTitle = simple("AlertDialogTitle", "alert-dialog.title", "cu-alert-dialog-title", "h2");
export const AlertTitle = simple("AlertTitle", "alert.title", "cu-alert-title", "h5");
export const AvatarFallback = simple("AvatarFallback", "avatar.fallback", "cu-avatar-fallback", "span");
export const AvatarImage = simple("AvatarImage", "avatar.image", "cu-avatar-image", "img");
export const Blockquote = simple("Blockquote", "blockquote", "cu-blockquote", "blockquote");
export const BreadcrumbItem = simple("BreadcrumbItem", "breadcrumb.item", "cu-breadcrumb-item", "li");
export const BreadcrumbLink = simple("BreadcrumbLink", "breadcrumb.link", "cu-breadcrumb-link", "a");
export const Card = simple("Card", "card", "cu-card");
export const CardContent = simple("CardContent", "card.content", "cu-card-content");
export const CardDescription = simple("CardDescription", "card.description", "cu-card-description", "p");
export const CardFooter = simple("CardFooter", "card.footer", "cu-card-footer");
export const CardHeader = simple("CardHeader", "card.header", "cu-card-header");
export const CardTitle = simple("CardTitle", "card.title", "cu-card-title", "h3");
export const CarouselSlide = simple("CarouselSlide", "carousel.slide", "cu-carousel-slide", "div", {
  "data-cu-carousel-slide": true,
});
export const ChartActions = simple("ChartActions", "chart.actions", "cu-chart-actions");
export const ChartDescription = simple("ChartDescription", "chart.description", "cu-chart-description", "p");
export const ChartEmpty = simple("ChartEmpty", "chart.empty", "cu-chart-empty");
export const ChartFooter = simple("ChartFooter", "chart.footer", "cu-chart-footer");
export const ChartHeader = simple("ChartHeader", "chart.header", "cu-chart-header");
export const ChartHeaderContent = simple("ChartHeaderContent", "chart.header-content", "cu-chart-header-content");
export const ChartTitle = simple("ChartTitle", "chart.title", "cu-chart-title", "h3");
export const ChartValue = simple("ChartValue", "chart.value", "cu-chart-value");
export const ChatBubbleAction = simple("ChatBubbleAction", "chat-bubble.action", "cu-chat-bubble-action", "button");
export const ChatBubbleActions = simple("ChatBubbleActions", "chat-bubble.actions", "cu-chat-bubble-actions");
export const ChatBubbleAvatar = simple("ChatBubbleAvatar", "chat-bubble.avatar", "cu-chat-bubble-avatar");
export const ChatBubbleContent = simple("ChatBubbleContent", "chat-bubble.content", "cu-chat-bubble-content");
export const ChatBubbleName = simple("ChatBubbleName", "chat-bubble.name", "cu-chat-bubble-name", "span");
export const ChatBubbleTimestamp = simple(
  "ChatBubbleTimestamp",
  "chat-bubble.timestamp",
  "cu-chat-bubble-timestamp",
  "span",
);
export const ChatInput = simple("ChatInput", "chat-input", "cu-chat-input");
export const Checkbox = simple("Checkbox", "checkbox", "cu-checkbox", "input", { type: "checkbox" });
export const CheckboxGroup = simple("CheckboxGroup", "checkbox-group", "cu-checkbox-group", "div", {
  "data-cu-checkbox-group": true,
});
export const Collapsible = simple("Collapsible", "collapsible", "cu-collapsible", "details");
export const CollapsibleContent = simple("CollapsibleContent", "collapsible.content", "cu-collapsible-content");
export const CommandPaletteEmpty = simple("CommandPaletteEmpty", "command-palette.empty", "cu-command-empty", "div", {
  "data-cu-command-empty": true,
  hidden: true,
});
export const CommandPaletteList = simple("CommandPaletteList", "command-palette.list", "cu-command-list", "div", {
  "data-cu-command-list": true,
});
export const CommandPaletteShortcut = simple(
  "CommandPaletteShortcut",
  "command-palette.shortcut",
  "cu-command-shortcut",
  "span",
);
export const ContextMenu = simple("ContextMenu", "context-menu", "cu-context-menu", "div", {
  "data-cu-context-menu": true,
});
export const ContextMenuContent = simple(
  "ContextMenuContent",
  "context-menu.content",
  "cu-context-menu-content",
  "div",
  { "data-cu-context-menu-content": true, hidden: true },
);
export const ContextMenuItem = simple("ContextMenuItem", "context-menu.item", "cu-dropdown-item");
export const DialogDescription = simple("DialogDescription", "dialog.description", "cu-dialog-description", "p");
export const DialogFooter = simple("DialogFooter", "dialog.footer", "cu-dialog-footer");
export const DialogHeader = simple("DialogHeader", "dialog.header", "cu-dialog-header");
export const DialogTitle = simple("DialogTitle", "dialog.title", "cu-dialog-title", "h2");
export const DrawerContent = simple("DrawerContent", "drawer.content", "cu-drawer-content");
export const DrawerDescription = simple("DrawerDescription", "drawer.description", "cu-drawer-description", "p");
export const DrawerFooter = simple("DrawerFooter", "drawer.footer", "cu-drawer-footer");
export const DrawerHeader = simple("DrawerHeader", "drawer.header", "cu-drawer-header");
export const DrawerTitle = simple("DrawerTitle", "drawer.title", "cu-drawer-title", "h2");
export const Dropdown = simple("Dropdown", "dropdown", "cu-dropdown", "div", { "data-cu-dropdown": true });
export const DropdownContent = simple("DropdownContent", "dropdown.content", "cu-dropdown-content", "div", {
  "data-cu-dropdown-content": true,
  hidden: true,
});
export const DropdownItem = simple("DropdownItem", "dropdown.item", "cu-dropdown-item");
export const DropdownLabel = simple("DropdownLabel", "dropdown.label", "cu-dropdown-label");
export const DropzoneDescription = simple(
  "DropzoneDescription",
  "dropzone.description",
  "cu-dropzone-description",
  "p",
);
export const DropzoneTitle = simple("DropzoneTitle", "dropzone.title", "cu-dropzone-title", "p");
export const EmptyState = simple("EmptyState", "empty-state", "cu-empty-state");
export const EmptyStateAction = simple("EmptyStateAction", "empty-state.action", "cu-empty-state-action");
export const EmptyStateDescription = simple(
  "EmptyStateDescription",
  "empty-state.description",
  "cu-empty-state-description",
  "p",
);
export const EmptyStateIcon = simple("EmptyStateIcon", "empty-state.icon", "cu-empty-state-icon");
export const EmptyStateTitle = simple("EmptyStateTitle", "empty-state.title", "cu-empty-state-title", "h3");
export const FileInput = simple("FileInput", "file-input", "cu-input-file", "input", { type: "file" });
export const FilterBar = simple("FilterBar", "filter-bar", "cu-filter-bar");
export const FilterBarFilters = simple("FilterBarFilters", "filter-bar.filters", "cu-filter-bar-filters");
export const FilterBarInner = simple("FilterBarInner", "filter-bar.inner", "cu-filter-bar-inner");
export const FilterBarSearch = simple("FilterBarSearch", "filter-bar.search", "cu-filter-bar-search");
export const FormDescription = simple("FormDescription", "form.description", "cu-form-description", "p");
export const FormError = simple("FormError", "form.error", "cu-form-error", "p");
export const FormGroup = simple("FormGroup", "form.group", "cu-form-group");
export const Header = simple("Header", "header", "cu-header", "header");
export const HeaderActions = simple("HeaderActions", "header.actions", "cu-header-actions");
export const HeaderBrand = simple("HeaderBrand", "header.brand", "cu-header-brand");
export const HeaderInner = simple("HeaderInner", "header.inner", "cu-header-inner");
export const HoverCard = simple("HoverCard", "hover-card", "cu-hover-card");
export const HoverCardContent = simple("HoverCardContent", "hover-card.content", "cu-hover-card-content");
export const Hr = simple("Hr", "hr", "cu-hr", "hr");
export const InputGroupText = simple("InputGroupText", "input-group.text", "cu-input-group-text", "span");
export const Link = simple("Link", "link", "cu-link", "a");
export const Menubar = simple("Menubar", "menubar", "cu-menubar", "div", { "data-cu-menubar": true });
export const MenubarContent = simple("MenubarContent", "menubar.content", "cu-menubar-content", "div", {
  "data-cu-menubar-content": true,
  hidden: true,
});
export const MenubarLabel = simple("MenubarLabel", "menubar.label", "cu-menubar-label");
export const MenubarMenu = simple("MenubarMenu", "menubar.menu", "cu-menubar-menu", "div", {
  "data-cu-menubar-menu": true,
});
export const MenubarShortcut = simple("MenubarShortcut", "menubar.shortcut", "cu-menubar-shortcut", "span");
export const MenubarTrigger = simple("MenubarTrigger", "menubar.trigger", "cu-menubar-trigger", "button", {
  "data-cu-menubar-trigger": true,
  "aria-expanded": "false",
});
export const PageHeader = simple("PageHeader", "page-header", "cu-page-header");
export const PageHeaderActions = simple("PageHeaderActions", "page-header.actions", "cu-page-header-actions");
export const PageHeaderContent = simple("PageHeaderContent", "page-header.content", "cu-page-header-content");
export const PageHeaderDescription = simple(
  "PageHeaderDescription",
  "page-header.description",
  "cu-page-header-description",
  "p",
);
export const PageHeaderTitle = simple("PageHeaderTitle", "page-header.title", "cu-page-header-title", "h1");
export const Popover = simple("Popover", "popover", "cu-popover", "div", { "data-cu-popover": true });
export const PopoverContent = simple("PopoverContent", "popover.content", "cu-popover-content");
export const Radio = simple("Radio", "radio", "cu-radio", "input", { type: "radio" });
export const Range = simple("Range", "range", "cu-range", "input", { type: "range" });
export const SettingItem = simple("SettingItem", "setting-item", "cu-setting-item");
export const SettingItemAction = simple("SettingItemAction", "setting-item.action", "cu-setting-item-action");
export const SettingItemContent = simple("SettingItemContent", "setting-item.content", "cu-setting-item-content");
export const SettingItemDescription = simple(
  "SettingItemDescription",
  "setting-item.description",
  "cu-setting-item-description",
  "p",
);
export const SettingItemIcon = simple("SettingItemIcon", "setting-item.icon", "cu-setting-item-icon");
export const SettingItemLabel = simple("SettingItemLabel", "setting-item.label", "cu-setting-item-label");
export const Sidebar = simple("Sidebar", "sidebar", "cu-sidebar", "aside");
export const SidebarContent = simple("SidebarContent", "sidebar.content", "cu-sidebar-content");
export const SidebarFooter = simple("SidebarFooter", "sidebar.footer", "cu-sidebar-footer");
export const SidebarGroup = simple("SidebarGroup", "sidebar.group", "cu-sidebar-group");
export const SidebarGroupTitle = simple("SidebarGroupTitle", "sidebar.group-title", "cu-sidebar-group-title", "h5");
export const SidebarHeader = simple("SidebarHeader", "sidebar.header", "cu-sidebar-header");
export const SidebarSection = simple("SidebarSection", "sidebar.section", "cu-sidebar-section");
export const SidebarSectionTitle = simple(
  "SidebarSectionTitle",
  "sidebar.section-title",
  "cu-sidebar-section-title",
  "h4",
);
export const Stat = simple("Stat", "stat", "cu-stat");
export const StatDescription = simple("StatDescription", "stat.description", "cu-stat-description", "p");
export const StatHeader = simple("StatHeader", "stat.header", "cu-stat-header");
export const StatLabel = simple("StatLabel", "stat.label", "cu-stat-label", "span");
export const StatValue = simple("StatValue", "stat.value", "cu-stat-value");
export const Table = simple("Table", "table", "cu-table", "table");
export const TableBody = simple("TableBody", "table.body", "cu-table-body", "tbody");
export const TableCaption = simple("TableCaption", "table.caption", "cu-table-caption", "caption");
export const TableCell = simple("TableCell", "table.cell", "cu-table-cell", "td");
export const TableFooter = simple("TableFooter", "table.footer", "cu-table-footer", "tfoot");
export const TableHead = simple("TableHead", "table.head", "cu-table-head", "th");
export const TableHeader = simple("TableHeader", "table.header", "cu-table-header", "thead");
export const TableRow = simple("TableRow", "table.row", "cu-table-row", "tr");
export const Tabs = simple("Tabs", "tabs", "cu-tabs");
export const TabsContent = simple("TabsContent", "tabs.content", "cu-tabs-content", "div", { role: "tabpanel" });
export const TabsList = simple("TabsList", "tabs.list", "cu-tabs-list", "div", { role: "tablist" });
export const Timeline = simple("Timeline", "timeline", "cu-timeline");
export const TimelineContent = simple("TimelineContent", "timeline.content", "cu-timeline-content");
export const TimelineItem = simple("TimelineItem", "timeline.item", "cu-timeline-item");
export const TimelineTime = simple("TimelineTime", "timeline.time", "cu-timeline-time", "time");
export const ToastDescription = simple("ToastDescription", "toast.description", "cu-toast-description", "p");
export const ToastTitle = simple("ToastTitle", "toast.title", "cu-toast-title", "p");
export const Toolbar = simple("Toolbar", "toolbar", "cu-toolbar", "div", { role: "toolbar" });
export const ToolbarGroup = simple("ToolbarGroup", "toolbar.group", "cu-toolbar-group");
export const Tour = simple("Tour", "tour", "cu-tour-overlay", "div", { "data-cu-tour": true });
export const TransferList = simple("TransferList", "transfer-list", "cu-transfer-list", "div", {
  "data-cu-transfer-list": true,
});
export const TransferListContent = simple("TransferListContent", "transfer-list.content", "cu-transfer-list-content");
export const TreeLeaf = simple("TreeLeaf", "tree.leaf", "cu-tree-leaf");
export const TreeView = simple("TreeView", "tree-view", "cu-tree");
