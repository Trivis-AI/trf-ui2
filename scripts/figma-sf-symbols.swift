// Traces SF Symbols into SVG path data for the TRF Mobile iOS kit (docs/20-figma.md, "Mobile kits").
// Mac only: SwiftUI renders the symbol into a PDF context, a CGPDFScanner reads the vector paths back.
//   PT=100 swift scripts/figma-sf-symbols.swift doc.badge.plus gearshape > sf.json
// Output: {name: {w, h, paths: [{d, evenodd}], ops}} in points, y down, weight medium.
// Soft-mask knockouts (badge plus signs, the gap between overlapping shapes) do not survive the PDF
// route: rebuild them in Figma (outline-stroke the upper shape, union, subtract from the lower one).
// SF Symbols are for mockups and store screenshots only, under Apple's SF Symbols licence.
import AppKit
import SwiftUI

final class Acc {
  var d = ""
  var ctm = CGAffineTransform.identity
  var stack: [CGAffineTransform] = []
  var paths: [(String, Bool)] = []
  var ops: [String: Int] = [:]
  var h: CGFloat = 0
  func pt(_ x: CGFloat, _ y: CGFloat) -> String {
    let p = CGPoint(x: x, y: y).applying(ctm)
    return String(format: "%.1f %.1f", p.x, h - p.y)
  }
}
func pop(_ s: CGPDFScannerRef, _ n: Int) -> [CGFloat] {
  var v = [CGFloat](repeating: 0, count: n)
  for i in (0..<n).reversed() { var x: CGPDFReal = 0; CGPDFScannerPopNumber(s, &x); v[i] = x }
  return v
}
func acc(_ info: UnsafeMutableRawPointer?) -> Acc { Unmanaged<Acc>.fromOpaque(info!).takeUnretainedValue() }

let table = CGPDFOperatorTableCreate()!
func reg(_ op: String, _ cb: @escaping CGPDFOperatorCallback) { CGPDFOperatorTableSetCallback(table, op, cb) }
reg("q") { _, i in let a = acc(i); a.stack.append(a.ctm); a.ops["q", default: 0] += 1 }
reg("Q") { _, i in let a = acc(i); a.ctm = a.stack.popLast() ?? .identity }
reg("cm") { s, i in let a = acc(i); let v = pop(s, 6); a.ctm = CGAffineTransform(a: v[0], b: v[1], c: v[2], d: v[3], tx: v[4], ty: v[5]).concatenating(a.ctm); a.ops["cm", default: 0] += 1 }
reg("m") { s, i in let a = acc(i); let v = pop(s, 2); a.d += "M" + a.pt(v[0], v[1]) }
reg("l") { s, i in let a = acc(i); let v = pop(s, 2); a.d += "L" + a.pt(v[0], v[1]) }
reg("c") { s, i in let a = acc(i); let v = pop(s, 6); a.d += "C" + a.pt(v[0], v[1]) + " " + a.pt(v[2], v[3]) + " " + a.pt(v[4], v[5]) }
reg("v") { s, i in let a = acc(i); let v = pop(s, 4); a.d += "V?" + a.pt(v[0], v[1]); a.ops["v", default: 0] += 1 }
reg("y") { s, i in let a = acc(i); let v = pop(s, 4); a.d += "C" + a.pt(v[0], v[1]) + " " + a.pt(v[2], v[3]) + " " + a.pt(v[2], v[3]) }
reg("h") { _, i in acc(i).d += "Z" }
reg("re") { s, i in let a = acc(i); let v = pop(s, 4); a.d += "M" + a.pt(v[0], v[1]) + "L" + a.pt(v[0]+v[2], v[1]) + "L" + a.pt(v[0]+v[2], v[1]+v[3]) + "L" + a.pt(v[0], v[1]+v[3]) + "Z" }
reg("f") { _, i in let a = acc(i); a.paths.append((a.d, false)); a.d = "" }
reg("F") { _, i in let a = acc(i); a.paths.append((a.d, false)); a.d = "" }
reg("f*") { _, i in let a = acc(i); a.paths.append((a.d, true)); a.d = "" }
reg("n") { _, i in let a = acc(i); a.d = ""; a.ops["n", default: 0] += 1 }
reg("W") { _, i in acc(i).ops["W", default: 0] += 1 }
reg("S") { _, i in let a = acc(i); a.ops["S", default: 0] += 1; a.d = "" }
reg("B") { _, i in let a = acc(i); a.ops["B", default: 0] += 1; a.paths.append((a.d, false)); a.d = "" }
reg("Do") { s, i in
  let a = acc(i); a.ops["Do", default: 0] += 1
  var namePtr: UnsafePointer<CChar>? = nil
  guard CGPDFScannerPopName(s, &namePtr), let np = namePtr else { return }
  let cs = CGPDFScannerGetContentStream(s)
  guard let obj = CGPDFContentStreamGetResource(cs, "XObject", np) else { a.ops["noxobj", default: 0] += 1; return }
  var stream: CGPDFStreamRef? = nil
  guard CGPDFObjectGetValue(obj, .stream, &stream), let st = stream, let dict = CGPDFStreamGetDictionary(st) else { return }
  var sub: UnsafePointer<CChar>? = nil
  CGPDFDictionaryGetName(dict, "Subtype", &sub)
  let subtype = sub.map { String(cString: $0) } ?? "?"
  a.ops["xobj:" + subtype, default: 0] += 1
  guard subtype == "Form" else { return }
  let saved = a.ctm
  var arr: CGPDFArrayRef? = nil
  if CGPDFDictionaryGetArray(dict, "Matrix", &arr), let m = arr {
    var v = [CGFloat](repeating: 0, count: 6)
    for k in 0..<6 { var x: CGPDFReal = 0; CGPDFArrayGetNumber(m, k, &x); v[k] = x }
    a.ctm = CGAffineTransform(a: v[0], b: v[1], c: v[2], d: v[3], tx: v[4], ty: v[5]).concatenating(a.ctm)
  }
  var res: CGPDFDictionaryRef? = nil
  CGPDFDictionaryGetDictionary(dict, "Resources", &res)
  let child = CGPDFContentStreamCreateWithStream(st, res ?? dict, cs)
  let sc2 = CGPDFScannerCreate(child, table, i)
  CGPDFScannerScan(sc2)
  a.ctm = saved
}
reg("BI") { _, i in acc(i).ops["BI", default: 0] += 1 }

let pointSize = CGFloat(Double(ProcessInfo.processInfo.environment["PT"] ?? "100")!)
var out: [String: Any] = [:]
@MainActor func pdfFor(_ name: String) -> (Data, CGSize)? {
  let view = Image(systemName: name).font(.system(size: pointSize, weight: .medium)).foregroundStyle(.black)
  let r = ImageRenderer(content: view)
  let data = NSMutableData()
  var size = CGSize.zero
  r.render { sz, draw in
    size = sz
    var box = CGRect(origin: .zero, size: sz)
    let ctx = CGContext(consumer: CGDataConsumer(data: data as CFMutableData)!, mediaBox: &box, nil)!
    ctx.beginPDFPage(nil); draw(ctx); ctx.endPDFPage(); ctx.closePDF()
  }
  return size == .zero ? nil : (data as Data, size)
}
for name in CommandLine.arguments.dropFirst() {
  guard NSImage(systemSymbolName: name, accessibilityDescription: nil) != nil, let (data, size) = MainActor.assumeIsolated({ pdfFor(name) }) else { out[name] = ["error": "missing"]; continue }
  let page = CGPDFDocument(CGDataProvider(data: data as CFData)!)!.page(at: 1)!
  let a = Acc(); a.h = size.height
  let cs = CGPDFContentStreamCreateWithPage(page)
  let sc = CGPDFScannerCreate(cs, table, Unmanaged.passUnretained(a).toOpaque())
  CGPDFScannerScan(sc)
  out[name] = ["w": size.width, "h": size.height, "paths": a.paths.map { ["d": $0.0, "evenodd": $0.1] }, "ops": a.ops]
}
let json = try! JSONSerialization.data(withJSONObject: out, options: [.sortedKeys])
print(String(data: json, encoding: .utf8)!)
