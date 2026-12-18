import type * as THREE from 'three';
import type { SpecimenRecord } from '@/types/specimen';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports a SpecimenRecord engineering datasheet as formatted JSON.
 */
export function exportSpecimenDatasheet(specimen: SpecimenRecord): void {
  const payload = {
    platform: 'FORGEXIN',
    exportedAt: new Date().toISOString(),
    specimen: {
      code: specimen.code,
      slug: specimen.slug,
      name: specimen.name,
      category: specimen.category,
      yearOriginated: specimen.yearOriginated,
      summary: specimen.summary,
      operatingPrinciple: specimen.operatingPrinciple,
      engineeringPrinciples: specimen.engineeringPrinciples,
      specs: specimen.specs,
      equations: specimen.equations,
      components: specimen.components,
      applications: specimen.applications,
      twinDefaults: specimen.twinDefaults,
    },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  triggerDownload(blob, `forgexin-${specimen.slug}-datasheet.json`);
}

/**
 * Exports a live Three.js Object3D assembly to binary GLB or JSON GLTF format.
 */
export async function exportSceneToGLTF(
  object: THREE.Object3D,
  filename: string,
  binary = true
): Promise<void> {
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
  const exporter = new GLTFExporter();

  return new Promise((resolve, reject) => {
    exporter.parse(
      object,
      (result) => {
        if (result instanceof ArrayBuffer) {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          triggerDownload(blob, `${filename}.glb`);
        } else {
          const json = JSON.stringify(result, null, 2);
          const blob = new Blob([json], { type: 'model/gltf+json' });
          triggerDownload(blob, `${filename}.gltf`);
        }
        resolve();
      },
      (error) => reject(error),
      { binary }
    );
  });
}
