/**
 * WebMCP declarative API — HTML attributes that turn a <form> into a tool
 * for in-browser AI agents (Chrome, WebMCP draft). React renders unknown
 * lowercase attributes as-is; these declarations only teach TypeScript.
 */
import 'react';

// The type parameter must match React's own declarations to merge with them
/* eslint-disable @typescript-eslint/no-unused-vars */
declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    /** Present (empty string) = the agent may submit without a user click */
    toolautosubmit?: '';
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string;
  }
}
/* eslint-enable @typescript-eslint/no-unused-vars */
