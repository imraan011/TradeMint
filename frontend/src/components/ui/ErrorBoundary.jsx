import { Component } from "react";
import { Button } from "./Button";
import styles from "./ErrorBoundary.module.scss";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.wrapper} role="alert">
          <h2 className={styles.title}>Something went wrong</h2>
          <p className={styles.text}>
            An unexpected error occurred. Please reload the page.
          </p>
          <Button onClick={this.handleReload}>Reload page</Button>
        </div>
      );
    }

    return this.props.children;
  }
}
