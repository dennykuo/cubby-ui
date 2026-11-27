/**
 * 全部互動元件定義（依初始化順序）。src/scripts/index.js（全量入口）依此登記；
 * 新增元件時在這裡加一行即可，核心（core/component.js）不需修改。
 */
import alertDialog from "./alert-dialog.js";
import alertExpandable from "./alert-expandable.js";
import backToTop from "./back-to-top.js";
import carousel from "./carousel.js";
import checkboxGroup from "./checkbox-group.js";
import codeBlock from "./code-block.js";
import colorPicker from "./color-picker.js";
import combobox from "./combobox.js";
import commandPalette from "./command-palette.js";
import contextMenu from "./context-menu.js";
import copyButton from "./copy-button.js";
import countdown from "./countdown.js";
import dataTableExpandable from "./data-table-expandable.js";
import datePicker, { calendar } from "./date-picker.js";
import dialog from "./dialog.js";
import drawer from "./drawer.js";
import dropdown from "./dropdown.js";
import dropzone from "./dropzone.js";
import hoverCard from "./hover-card.js";
import imageCompare from "./image-compare.js";
import inputClearable from "./input-clearable.js";
import kanban from "./kanban.js";
import menubar from "./menubar.js";
import mobileNav from "./mobile-nav.js";
import multiSelect from "./multi-select.js";
import numberInput from "./number-input.js";
import passwordInput from "./password-input.js";
import pinInput from "./pin-input.js";
import popover from "./popover.js";
import rating from "./rating.js";
import resizable from "./resizable.js";
import searchClear from "./search-clear.js";
import segmentedControl from "./segmented-control.js";
import sortableList from "./sortable-list.js";
import speedDial from "./speed-dial.js";
import tabs, { tabsScroll } from "./tabs.js";
import tagInput from "./tag-input.js";
import toast from "./toast.js";
import toggleGroup from "./toggle-group.js";
import tour from "./tour.js";
import transferList from "./transfer-list.js";

export const components = [
  tabs,
  tabsScroll,
  dropdown,
  combobox,
  multiSelect,
  numberInput,
  dropzone,
  transferList,
  dialog,
  drawer,
  alertDialog,
  toast,
  popover,
  hoverCard,
  menubar,
  mobileNav,
  passwordInput,
  segmentedControl,
  pinInput,
  checkboxGroup,
  codeBlock,
  copyButton,
  carousel,
  contextMenu,
  resizable,
  commandPalette,
  calendar,
  datePicker,
  colorPicker,
  toggleGroup,
  rating,
  tagInput,
  sortableList,
  countdown,
  imageCompare,
  speedDial,
  backToTop,
  kanban,
  tour,
  inputClearable,
  searchClear,
  alertExpandable,
  dataTableExpandable,
];
