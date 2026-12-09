export class CameraService {
  private stream: MediaStream | null = null;
  private requestId = 0;

  async start(video: HTMLVideoElement): Promise<MediaStream> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera access is unavailable. Open this app on localhost or through HTTPS in a supported browser.');
    }

    const requestId = ++this.requestId;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30, max: 30 },
      },
    });

    // getUserMedia cannot be cancelled while the browser permission prompt is open.
    // If Stop was pressed while permission was pending, immediately release this stream.
    if (requestId !== this.requestId) {
      stream.getTracks().forEach((track) => track.stop());
      throw new DOMException('Camera request was cancelled.', 'AbortError');
    }

    this.stream = stream;
    video.srcObject = stream;
    video.muted = true;
    video.playsInline = true;
    await video.play();
    return stream;
  }

  stop(video?: HTMLVideoElement | null): void {
    this.requestId += 1;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    if (video) {
      video.pause();
      video.srcObject = null;
    }
  }

  get active(): boolean {
    return Boolean(this.stream?.getVideoTracks().some((track) => track.readyState === 'live'));
  }
}
