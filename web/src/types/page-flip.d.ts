declare module 'page-flip' {
  export interface FlipEvent {
    data: number;
  }

  export interface PageFlipOptions {
    width: number;
    height: number;
    size: 'fixed' | 'stretch';
    minWidth: number;
    maxWidth: number;
    minHeight: number;
    maxHeight: number;
    showCover: boolean;
    usePortrait: boolean;
    maxShadowOpacity: number;
    mobileScrollSupport: boolean;
    clickEventForward: boolean;
    useMouseEvents: boolean;
    showPageCorners: boolean;
    disableFlipByClick: boolean;
    swipeDistance: number;
    flippingTime: number;
  }

  export class PageFlip {
    constructor(element: HTMLElement, options: PageFlipOptions);
    loadFromHTML(items: HTMLElement[] | NodeListOf<HTMLElement>): void;
    on(event: 'flip', callback: (event: FlipEvent) => void): this;
    flipNext(): void;
    flipPrev(): void;
    flip(page: number): void;
    update(): void;
    destroy(): void;
  }
}
