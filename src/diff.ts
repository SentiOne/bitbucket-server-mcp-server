interface DiffPath {
  toString: string;
}

interface DiffLine {
  line: string;
}

interface DiffSegment {
  type: 'CONTEXT' | 'ADDED' | 'REMOVED';
  lines: DiffLine[];
}

interface DiffHunk {
  sourceLine: number;
  sourceSpan: number;
  destinationLine: number;
  destinationSpan: number;
  segments: DiffSegment[];
}

interface FileDiff {
  source?: DiffPath | null;
  destination?: DiffPath | null;
  hunks?: DiffHunk[];
  binary?: boolean;
}

export interface BitbucketDiff {
  diffs?: FileDiff[];
}

const SegmentPrefixes: Record<DiffSegment['type'], string> = {
  CONTEXT: ' ',
  ADDED: '+',
  REMOVED: '-'
};

function renderFileDiff(fileDiff: FileDiff): string[] {
  const sourcePath = fileDiff.source?.toString;
  const destinationPath = fileDiff.destination?.toString;
  const headerPath = destinationPath ?? sourcePath ?? 'unknown';
  const lines = [
    `diff --git a/${sourcePath ?? headerPath} b/${headerPath}`,
    sourcePath ? `--- a/${sourcePath}` : '--- /dev/null',
    destinationPath ? `+++ b/${destinationPath}` : '+++ /dev/null'
  ];
  if (fileDiff.binary) {
    lines.push('Binary files differ');
    return lines;
  }
  for (const hunk of fileDiff.hunks ?? []) {
    lines.push(`@@ -${hunk.sourceLine},${hunk.sourceSpan} +${hunk.destinationLine},${hunk.destinationSpan} @@`);
    for (const segment of hunk.segments) {
      for (const diffLine of segment.lines) {
        lines.push(`${SegmentPrefixes[segment.type]}${diffLine.line}`);
      }
    }
  }
  return lines;
}

export function renderUnifiedDiff(diff: BitbucketDiff): string {
  return (diff.diffs ?? [])
    .flatMap(renderFileDiff)
    .join('\n');
}
