// Traces Feather glyphs from trivisapp's own icon font for the TRF Mobile Android kit
// (docs/20-figma.md, "Mobile kits"). Mac only (CoreText).
//   F=../trivisapp/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons
//   swift scripts/figma-feather.swift $F/Fonts/Feather.ttf $F/glyphmaps/Feather.json file-plus settings > feather.json
// Output: {name: {w, h, paths}} in a 24-unit em box, y down. The glyphs sit 0.42 low, so place the
// paths with viewBox "0 0.42 24 24".
import CoreText
import Foundation
// args: font file, glyphmap json, names...  -> {name: {w,h,paths:[{d,evenodd}]}} in a 24-unit em box, y down
let args = CommandLine.arguments
let cg = CGFont(CGDataProvider(url: URL(fileURLWithPath: args[1]) as CFURL)!)!
let font = CTFontCreateWithGraphicsFont(cg, 24, nil, nil)
let map = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: args[2]))) as! [String: Int]
let asc = CTFontGetAscent(font), desc = CTFontGetDescent(font)
var out: [String: Any] = [:]
for name in args.dropFirst(3) {
  guard let cp = map[name] else { out[name] = ["error": "missing"]; continue }
  var ch = Array(String(UnicodeScalar(UInt32(cp))!).utf16); var g = [CGGlyph](repeating: 0, count: ch.count)
  CTFontGetGlyphsForCharacters(font, &ch, &g, ch.count)
  guard let path = CTFontCreatePathForGlyph(font, g[0], nil) else { out[name] = ["error": "nopath"]; continue }
  var d = ""
  let f = { (p: CGPoint) in String(format: "%.2f %.2f", p.x, asc - p.y) }
  path.applyWithBlock { e in
    let el = e.pointee, p = el.points
    switch el.type {
    case .moveToPoint: d += "M" + f(p[0])
    case .addLineToPoint: d += "L" + f(p[0])
    case .addQuadCurveToPoint: d += "Q" + f(p[0]) + " " + f(p[1])
    case .addCurveToPoint: d += "C" + f(p[0]) + " " + f(p[1]) + " " + f(p[2])
    case .closeSubpath: d += "Z"
    @unknown default: break
    }
  }
  var adv = CGSize.zero; CTFontGetAdvancesForGlyphs(font, .horizontal, &g, &adv, 1)
  out[name] = ["w": adv.width, "h": asc + desc, "paths": [["d": d, "evenodd": false]]]
}
print(String(data: try! JSONSerialization.data(withJSONObject: out, options: [.sortedKeys]), encoding: .utf8)!)
