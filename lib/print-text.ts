import type { SceneNode } from "./editor-scene";

// Advance widths in thousandths of an em, from the bundled faces, ASCII 32–126.
// Server previews must break on the same words as a freshly loaded client.
// prettier-ignore
const advances: Record<string,number[]> = {
  "DM Sans": [266,250,291,804,580,786,734,159,373,373,480,550,182,541,198,392,684,312,576,591,607,610,628,534,608,628,202,227,550,550,550,524,1005,664,603,717,688,565,535,758,681,234,501,584,527,841,691,774,580,774,594,580,561,655,669,968,603,580,541,314,392,314,622,660,213,544,626,572,627,568,340,558,575,240,243,504,223,891,574,593,626,627,370,502,392,573,527,763,496,556,458,427,234,427,550],
  "DM Sans bold": [235,309,367,857,604,902,781,197,405,405,513,579,246,576,252,427,704,364,577,603,650,622,634,537,633,635,254,278,579,579,579,538,1046,709,638,738,707,583,556,778,714,272,541,653,558,886,729,784,614,784,631,604,597,685,706,1018,670,635,577,377,427,377,677,725,235,586,655,607,655,602,371,596,618,274,274,578,267,941,617,610,655,655,409,532,433,616,565,820,571,604,490,470,272,470,579],
  "Eczar": [265,297,343,622,533,823,666,169,275,274,369,571,244,353,200,403,564,407,545,531,566,547,529,459,505,502,218,245,573,592,573,582,1036,696,619,558,655,563,552,675,751,335,347,651,548,901,745,652,581,691,638,533,597,700,680,919,670,597,574,346,388,350,539,532,285,507,520,415,541,451,326,546,588,283,272,564,298,878,590,491,550,528,427,419,343,568,505,738,540,503,482,419,293,425,599],
  "Eczar bold": [265,349,442,621,600,831,701,186,358,358,418,570,308,463,290,422,602,454,599,591,614,573,582,510,570,570,286,312,577,580,577,641,1083,730,693,599,732,643,632,710,829,405,406,753,619,981,788,687,655,724,719,600,668,755,724,1011,713,676,660,417,410,418,497,532,299,563,572,463,592,500,388,580,640,346,328,625,353,946,647,527,601,577,495,459,402,634,550,786,587,564,523,529,323,532,605],
  "Alex Brush": [198,259,206,791,537,701,753,130,375,651,352,406,194,297,226,604,576,349,648,718,568,662,612,494,608,440,226,226,318,406,318,401,842,1020,819,726,921,691,632,828,951,576,822,936,658,1136,925,784,1057,797,752,748,661,801,690,1135,640,882,739,585,551,556,370,806,221,412,365,283,467,257,242,370,376,226,201,394,243,631,403,281,377,332,394,359,297,425,301,449,427,370,386,323,219,425,303],
  "Bodoni Moda": [250,318,370,638,555,1000,804,200,362,362,632,530,215,360,200,528,620,435,550,521,595,500,560,505,550,560,198,215,560,560,560,550,1010,772,656,716,726,619,599,739,762,387,450,705,604,873,774,750,639,750,722,576,674,726,774,1005,767,734,577,325,528,325,545,560,500,523,609,510,609,524,398,596,596,303,305,604,333,861,596,561,609,609,442,439,336,598,542,762,577,547,467,272,238,272,688],
  "Instrument Serif": [170,275,374,629,424,591,525,235,346,346,449,531,219,426,219,258,461,248,404,373,394,387,411,365,437,414,299,301,531,531,531,358,665,457,479,475,536,454,411,514,545,250,251,499,414,665,542,540,469,541,525,424,461,537,458,653,545,478,427,326,256,326,431,372,355,474,431,351,474,348,273,401,476,288,266,447,240,745,521,414,450,425,368,302,272,508,412,609,450,418,385,320,252,320,531],
  "Italiana": [299,282,324,600,583,653,900,100,300,300,556,654,92,400,110,491,646,399,439,375,444,348,500,414,540,500,250,250,569,739,569,431,1070,622,570,617,622,525,503,649,591,318,293,601,480,794,593,720,572,720,601,515,490,629,590,846,551,533,545,430,600,430,560,437,299,519,520,481,598,499,255,511,556,243,231,437,233,800,526,560,530,521,359,422,334,526,470,790,508,486,468,400,284,399,588],
};

let context: CanvasRenderingContext2D | null = null;

export function measure(node: SceneNode) {
  const face = node.fontFamily || "DM Sans";
  const style = node.fontStyle || "normal";
  const widths = advances[face + (style.includes("bold") ? " bold" : "")];
  const size = node.fontSize || 13;
  const spacing = node.letterSpacing || 0;
  return (word: string) => {
    if (widths && /^[ -~]*$/.test(word)) {
      let width = 0;
      for (const char of word) width += widths[char.charCodeAt(0) - 32];
      return (width * size) / 1000 + word.length * spacing;
    }
    // System fonts and scripts that require shaping use browser metrics.
    if (typeof document !== "undefined") {
      context ??= document.createElement("canvas").getContext("2d");
      if (context) {
        context.font = style + " " + size + 'px "' + face + '", Eczar, serif';
        return context.measureText(word).width + word.length * spacing;
      }
    }
    return word.length * (size * 0.58 + spacing);
  };
}

export function wrapText(node: SceneNode) {
  const width = node.width * 0.968;
  const measureWord = measure(node);
  const lines: string[] = [];
  const text = node.text ?? "";
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    let used = 0;
    for (const word of paragraph.match(/\S+\s*|^\s+/gu) ?? []) {
      const full = measureWord(word);
      const trimmed = word.trimEnd();
      const actual = trimmed === word ? full : measureWord(trimmed);
      if (line && used + actual > width) {
        lines.push(line.trimEnd());
        line = "";
        used = 0;
      }
      if (actual > width) {
        // Break even very long email addresses or words, keeping Indic clusters intact.
        const parts =
          typeof Intl.Segmenter === "function"
            ? Array.from(new Intl.Segmenter().segment(word), ({ segment }) => segment)
            : Array.from(word);
        for (const part of parts) {
          const length = measureWord(part);
          if (used + length > width && line && part.trim()) {
            lines.push(line.trimEnd());
            line = "";
            used = 0;
          }
          line += part;
          used += length;
        }
      } else {
        line += word;
        used += full;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}
