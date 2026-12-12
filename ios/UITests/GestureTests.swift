// Drives the real gesture recognizers and checks what the camera did.
import XCTest

final class GestureTests: XCTestCase {
    private var app: XCUIApplication!
    override func setUp() {
        continueAfterFailure = true
        app = XCUIApplication()
        app.launchArguments = ["-time", "Day", "-weather", "Clear", "-at", "15/40.6720/-73.9770"]
        app.launch()
        XCTAssertTrue(map.waitForExistence(timeout: 40))
        sleep(4)
    }
    private var map: XCUIElement { app.otherElements["map"] }
    private struct Cam { let zoom, lat, lon, bearing, tilt: Double }
    private var cam: Cam { let n = (map.value as? String ?? "").split(whereSeparator: { !"0123456789.-".contains($0) }).compactMap { Double($0) }; return n.count >= 5 ? Cam(zoom: n[0], lat: n[1], lon: n[2], bearing: n[3], tilt: n[4]) : Cam(zoom: 0, lat: 0, lon: 0, bearing: 0, tilt: 0) }
    private func at(_ x: Double, _ y: Double) -> XCUICoordinate { map.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)) }

    func testPanFollowsFinger() {
        let a = cam
        at(0.5, 0.5).press(forDuration: 0.02, thenDragTo: at(0.2, 0.3), withVelocity: .slow, thenHoldForDuration: 0.3)
        let b = cam
        XCTAssertGreaterThan(b.lon, a.lon); XCTAssertLessThan(b.lat, a.lat); XCTAssertEqual(a.zoom, b.zoom, accuracy: 0.01)
    }
    func testPinchZooms() {
        // the sheet would catch the lower finger of a wide pinch
        app.terminate(); app.launchArguments += ["-nosheet", "YES"]; app.launch(); XCTAssertTrue(map.waitForExistence(timeout: 40)); sleep(4)
        let a = cam.zoom
        map.pinch(withScale: 2.5, velocity: 2); sleep(1)
        let b = cam.zoom
        XCTAssertGreaterThan(b, a + 0.5)
        map.pinch(withScale: 0.4, velocity: -2); sleep(1)
        XCTAssertLessThan(cam.zoom, b - 0.4)
    }
    func testDoubleTapZoomsIn() { let a = cam.zoom; at(0.5, 0.4).doubleTap(); sleep(1); XCTAssertEqual(cam.zoom, a + 1, accuracy: 0.05) }
    func testTwoFingerTapZoomsOut() { let a = cam.zoom; map.twoFingerTap(); sleep(1); XCTAssertEqual(cam.zoom, a - 1, accuracy: 0.05) }
    func testRotate() { map.rotate(0.9, withVelocity: 1); sleep(1); XCTAssertGreaterThan(abs(cam.bearing), 8) }
    func testLongPressDropsPin() { at(0.3, 0.32).press(forDuration: 0.9); XCTAssertTrue(app.staticTexts["Dropped pin"].waitForExistence(timeout: 4)) }
    func testSearchOpensPlaceAndDirections() {
        let field = app.textFields.firstMatch
        field.tap(); field.typeText("community bookstore")
        let row = app.buttons.containing(NSPredicate(format: "label CONTAINS 'Community Bookstore'")).firstMatch
        XCTAssertTrue(row.waitForExistence(timeout: 6)); row.tap()
        XCTAssertTrue(app.buttons["Directions"].waitForExistence(timeout: 6))
        let link = app.buttons.containing(NSPredicate(format: "label CONTAINS 'Time Out'")).firstMatch
        XCTAssertTrue(link.waitForExistence(timeout: 4)); link.tap()
        XCTAssertTrue(app.buttons["Done"].waitForExistence(timeout: 12) || app.buttons["Close"].waitForExistence(timeout: 2), "Safari sheet")
    }
    func testMarkPersists() {
        app.terminate(); app.launchArguments += ["-select", "v-community-bookstore"]; app.launch()
        let mark = app.buttons["Mark"]
        XCTAssertTrue(mark.waitForExistence(timeout: 30)); mark.tap()
        XCTAssertTrue(app.buttons["Remove mark"].waitForExistence(timeout: 3))
        app.terminate(); app.launch()
        XCTAssertTrue(app.buttons["Remove mark"].waitForExistence(timeout: 30))
        app.buttons["Remove mark"].tap()
    }
    func testSwipeCoasts() {
        let a = cam
        at(0.6, 0.45).press(forDuration: 0.01, thenDragTo: at(0.3, 0.45), withVelocity: 2400, thenHoldForDuration: 0)
        let b = cam; usleep(500_000)
        XCTAssertGreaterThan(cam.lon, b.lon, "keeps moving after the finger leaves")
        XCTAssertGreaterThan(b.lon, a.lon)
    }
    func testZoomSpringsBackFromLimit() {
        app.terminate(); app.launchArguments = ["-time", "Day", "-weather", "Clear", "-at", "18.95/40.6720/-73.9770", "-nosheet", "YES"]; app.launch(); XCTAssertTrue(map.waitForExistence(timeout: 40)); sleep(4)
        map.pinch(withScale: 2.5, velocity: 2); sleep(2)
        XCTAssertEqual(cam.zoom, 19, accuracy: 0.01)
    }
}
