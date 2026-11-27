import ExpoModulesCore
import FamilyControls

public class FocusModeModule: Module {
  public func definition() -> ModuleDefinition {
    Name("FocusMode")

    AsyncFunction("enable") { () async -> [String: Any] in
      if #available(iOS 16.0, *) {
        do {
          try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
          return ["ok": true, "reason": "manual_airplane"]
        } catch {
          return ["ok": false, "reason": "family_controls_unavailable"]
        }
      }
      return ["ok": false, "reason": "family_controls_unavailable"]
    }

    AsyncFunction("disable") { () -> [String: Any] in
      return ["ok": true]
    }

    AsyncFunction("listApps") { () -> [[String: String]] in
      return []
    }
  }
}
