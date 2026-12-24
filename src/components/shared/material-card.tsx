'use client';

import { StudyMaterial, MaterialType } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  FileSpreadsheet,
  Presentation,
  Archive,
  Video,
  Image as ImageIcon,
  Download,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { getMaterialDownloadUrl } from '@/lib/api-service';
import { toast } from 'sonner';
import { getApiErrorMessage } from './error-state';

const typeConfig: Record<MaterialType, { icon: typeof FileText; color: string; label: string }> = {
  pdf: { icon: FileText, color: 'text-red-500 bg-red-500/10', label: 'PDF' },
  video: { icon: Video, color: 'text-violet-500 bg-violet-500/10', label: 'Video' },
  presentation: { icon: Presentation, color: 'text-orange-500 bg-orange-500/10', label: 'PPT' },
  document: { icon: FileSpreadsheet, color: 'text-blue-500 bg-blue-500/10', label: 'DOC' },
  archive: { icon: Archive, color: 'text-purple-500 bg-purple-500/10', label: 'ZIP' },
  image: { icon: ImageIcon, color: 'text-emerald-500 bg-emerald-500/10', label: 'Image' },
};

interface MaterialCardProps {
  material: StudyMaterial;
  showCourse?: boolean;
  onDelete?: (id: string) => void;
}

export function MaterialCard({ material, showCourse = false, onDelete }: MaterialCardProps) {
  const cfg = typeConfig[material.type] || typeConfig.document;
  const Icon = cfg.icon;

  const handleOpen = async () => {
    try {
      const url = await getMaterialDownloadUrl(material.id);
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        toast.error('No download URL available for this material');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to get download URL'));
    }
  };

  return (
    <Card className="group hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-300 hover:border-violet-500/20">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${cfg.color}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-sm font-semibold truncate">{material.title}</h3>
              <Badge variant="outline" className="text-[10px] shrink-0">{cfg.label}</Badge>
            </div>
            {showCourse && (
              <p className="text-xs text-muted-foreground mb-2">
                <span className="font-medium text-foreground">{material.courseName || 'Course'}</span>
                {material.topicTitle ? ` · ${material.topicTitle}` : ''}
              </p>
            )}
            <div className="flex items-center justify-between gap-2 mt-2">
              <span className="text-xs text-muted-foreground">{material.fileSize}</span>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={handleOpen}>
                  <ExternalLink className="h-3 w-3" /> Open
                </Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-violet-600" onClick={handleOpen}>
                  <Download className="h-3 w-3" /> Download
                </Button>
                {onDelete && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
                    onClick={() => onDelete(material.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
