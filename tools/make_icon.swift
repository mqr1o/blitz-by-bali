// Draws the app icon: gold matrix columns, a storm cloud and a lightning bolt.
import AppKit

func rgb(_ hex: Int, _ a: CGFloat = 1) -> CGColor {
    CGColor(srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: a)
}

func draw(_ px: Int) -> Data {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: px, pixelsHigh: px, bitsPerSample: 8,
                               samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                               colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let c = NSGraphicsContext.current!.cgContext
    c.scaleBy(x: CGFloat(px) / 1024, y: CGFloat(px) / 1024)

    let tile = CGPath(roundedRect: CGRect(x: 100, y: 100, width: 824, height: 824),
                      cornerWidth: 185, cornerHeight: 185, transform: nil)
    c.addPath(tile); c.setFillColor(rgb(0x050505)); c.fillPath()

    c.saveGState()
    c.addPath(tile); c.clip()
    srand48(7)
    let glyphs = Array("アイウエオカキクケコ0123456789BALI")
    for col in 0..<14 {
        let head = 120 + drand48() * 560
        for row in 0..<13 {
            let y = head + Double(row) * 60
            let alpha = max(0, 0.55 - Double(row) * 0.05)
            let text = String(glyphs[Int(drand48() * Double(glyphs.count))]) as NSString
            text.draw(at: NSPoint(x: 120 + Double(col) * 58, y: y), withAttributes: [
                .font: NSFont.monospacedSystemFont(ofSize: 40, weight: .bold),
                .foregroundColor: NSColor(cgColor: rgb(0xd4af37, CGFloat(alpha)))!])
        }
    }
    c.restoreGState()

    // cloud: outline pass, then fill pass, so overlapping circles read as one shape
    let parts = [CGRect(x: 205, y: 455, width: 250, height: 250), CGRect(x: 330, y: 500, width: 340, height: 340),
                 CGRect(x: 560, y: 470, width: 260, height: 260), CGRect(x: 280, y: 455, width: 440, height: 170)]
    c.saveGState()
    c.setShadow(offset: .zero, blur: 40, color: rgb(0xd4af37, 0.9))
    c.setFillColor(rgb(0xd4af37))
    for r in parts { c.fillEllipse(in: r.insetBy(dx: -18, dy: -18)) }
    c.restoreGState()
    c.setFillColor(rgb(0x12100a))
    for r in parts { c.fillEllipse(in: r) }

    // lightning bolt
    let pts = [(590, 665), (360, 410), (495, 410), (415, 170), (680, 480), (530, 480)]
    let bolt = CGMutablePath()
    bolt.addLines(between: pts.map { CGPoint(x: $0.0, y: $0.1) }); bolt.closeSubpath()
    c.saveGState()
    c.setShadow(offset: .zero, blur: 55, color: rgb(0xf0cf6a))
    c.addPath(bolt); c.setFillColor(rgb(0xf0cf6a)); c.fillPath()
    c.restoreGState()
    c.addPath(bolt); c.setStrokeColor(rgb(0x050505)); c.setLineWidth(12); c.strokePath()

    c.addPath(tile); c.setStrokeColor(rgb(0xd4af37)); c.setLineWidth(10); c.strokePath()
    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])!
}

let out = URL(fileURLWithPath: CommandLine.arguments[1])
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)
for size in [16, 32, 128, 256, 512] {
    try draw(size).write(to: out.appendingPathComponent("icon_\(size)x\(size).png"))
    try draw(size * 2).write(to: out.appendingPathComponent("icon_\(size)x\(size)@2x.png"))
}
