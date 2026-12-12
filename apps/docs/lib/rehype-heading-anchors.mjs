/**
 * Appends a hover "#" link to every h2/h3 that has an id (Astro adds the ids), so readers can
 * copy a link to a section. No dependencies: walks the HAST tree directly.
 */
export default function rehypeHeadingAnchors() {
  return (tree) => {
    const visit = (node) => {
      if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3") && node.properties?.id) {
        node.properties.className = [...(node.properties.className ?? []), "group/heading", "scroll-mt-20"];
        node.children.push({
          type: "element",
          tagName: "a",
          properties: {
            href: `#${node.properties.id}`,
            className: ["heading-anchor"],
            ariaLabel: "Link to this section",
            "data-md-skip": "",
          },
          children: [{ type: "text", value: "#" }],
        });
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
