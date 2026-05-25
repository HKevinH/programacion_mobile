import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: "app-shell-modal",
  templateUrl: "./app-shell-modal.component.html",
  styleUrls: ["./app-shell-modal.component.scss"],
  standalone: false,
})
export class AppShellModalComponent {
  @Input() isOpen = false;
  @Input() title = "";
  @Input() subtitle = "";
  @Input() fullscreen = false;
  @Input() canDismiss = true;
  @Input() cssClass = "";

  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() dismissed = new EventEmitter<void>();
  @Output() presented = new EventEmitter<void>();

  get modalCssClass(): string {
    const classes = ["app-shell-modal"];
    if (this.fullscreen) {
      classes.push("app-shell-modal--fullscreen");
    }
    if (this.cssClass.trim()) {
      classes.push(this.cssClass.trim());
    }
    return classes.join(" ");
  }

  close(): void {
    if (!this.canDismiss) {
      return;
    }
    this.isOpenChange.emit(false);
    this.dismissed.emit();
  }

  onDidDismiss(): void {
    this.isOpenChange.emit(false);
    this.dismissed.emit();
  }

  onDidPresent(): void {
    this.presented.emit();
  }
}
