import { Rest, Slot, UserClass, cx, defineComponent, h, match, prop, t, when } from "@/spec/runtime";

export const Button = defineComponent({
  name: "Button",
  blade: "button",
  props: {
    variant: prop.enum(
      ["default", "destructive", "outline", "secondary", "ghost", "link", "success", "warning", "info"],
      "default",
    ),
    size: prop.enum(["default", "sm", "lg", "icon", "xs", "xl"], "default"),
    href: prop.string(undefined, "有值時輸出 <a>，否則為 <button>"),
  },
  render: (p) => {
    const classes = cx(
      "cu-button",
      t`cu-button-${p.variant}`,
      match(p.size, { default: "cu-button-md" }, (s) => t`cu-button-${s}`),
      UserClass,
    );
    return when(
      p.href,
      <a href={p.href} class={classes} {...Rest}>
        <Slot />
      </a>,
      <button class={classes} {...Rest}>
        <Slot />
      </button>,
    );
  },
});
