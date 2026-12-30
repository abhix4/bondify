import Image from "next/image";
import { PAGE_HEIGHT, PAGE_WIDTH, type ScenePage } from "@/lib/editor-scene";

// A lightweight first page for galleries. Use the same A4 coordinates and crop as the canvas.
export default function TemplatePreview({ page }: { page: ScenePage }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none relative block w-full overflow-hidden bg-white select-none"
      style={{ containerType: "inline-size", aspectRatio: `${PAGE_WIDTH}/${PAGE_HEIGHT}` }}
    >
      {page.nodes.map((node) =>
        node.hidden ? null : (
          <span
            key={node.id}
            style={{
              position: "absolute",
              left: `${(node.x / PAGE_WIDTH) * 100}%`,
              top: `${(node.y / PAGE_HEIGHT) * 100}%`,
              width: `${(node.width / PAGE_WIDTH) * 100}%`,
              height: `${(node.height / PAGE_HEIGHT) * 100}%`,
              opacity: node.opacity,
              // Pre-measured lines have their own A4 positions. Leave space for
              // script flourishes and descenders outside the CSS line box.
              overflow: node.printedText === undefined ? "hidden" : "clip",
              overflowClipMargin: node.printedText === undefined ? undefined : "0.25em",
              ...(node.frame
                ? {
                    borderRadius:
                      node.frame === "arch"
                        ? "50% 50% 0 0 / 43% 43% 0 0"
                        : node.frame === "square"
                          ? 0
                          : "50%",
                    boxShadow: "0 0 0 .57cqw white, 0 0 0 .76cqw " + node.stroke,
                  }
                : {}),
              mixBlendMode: node.tintPaper ? "multiply" : "normal",
              ...(node.kind === "rect"
                ? {
                    background: node.fill,
                    border:
                      node.stroke &&
                      `${((node.strokeWidth ?? 1) / PAGE_WIDTH) * 100}cqw solid ${node.stroke}`,
                  }
                : node.kind === "text"
                  ? {
                      color: node.fill,
                      fontFamily: node.fontFamily,
                      fontStyle: node.fontStyle?.includes("italic") ? "italic" : "normal",
                      fontWeight: node.fontStyle?.includes("bold") ? 700 : 400,
                      letterSpacing: node.letterSpacing
                        ? (node.letterSpacing / PAGE_WIDTH) * 100 + "cqw"
                        : undefined,
                      fontSize: `${((node.fontSize ?? 12) / PAGE_WIDTH) * 100}cqw`,
                      textAlign: node.align ?? "left",
                      lineHeight: 1.3,
                      whiteSpace: node.printedText === undefined ? "pre-wrap" : "pre",
                      overflowWrap: "anywhere",
                    }
                  : {}),
            }}
          >
            {node.kind === "image" && node.src ? (
              <Image
                src={node.src}
                alt=""
                loading="lazy"
                fill
                unoptimized
                draggable={false}
                style={{
                  objectPosition:
                    node.fit === "cover"
                      ? `${node.photoPosition ?? 50}% ${node.photoPosition ?? 50}%`
                      : undefined,
                  objectFit: node.fit === "stretch" ? "fill" : (node.fit ?? "contain"),
                }}
              />
            ) : (
              (node.printedText ?? node.text)
            )}
          </span>
        ),
      )}
    </span>
  );
}
