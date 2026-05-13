'use client';

import { StudyMaterial } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, FileSpreadsheet, Presentation, Archive, ExternalLink, BookOpen, Download, Eye } from 'lucide-react';

const typeConfig = {
  pdf: { icon: FileText, color: 'text-red-500 bg-red-500/10', label: 'PDF' },
  doc: { icon: FileSpreadsheet, color: 'text-blue-500 bg-blue-500/10', label: 'DOC' },
  ppt: { icon: Presentation, color: 'text-orange-500 bg-orange-500/10', label: 'PPT' },
  zip: { icon: Archive, color: 'text-purple-500 bg-purple-500/10', label: 'ZIP' },
  ebook: { icon: BookOpen, color: 'text-emerald-500 bg-emerald-500/10', label: 'E-Book' },
  link: { icon: ExternalLink, color: 'text-cyan-500 bg-cyan-500/10', label: 'Link' },
};

export function MaterialCard({ material, showCourse = false }: { material: StudyMaterial; showCourse?: boolean }) {
  const cfg = typeConfig[material.type];
  const Icon = cfg.icon;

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
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{material.description}</p>
            {showCourse && (
              <p className="text-xs text-muted-foreground mb-2">
                <span className="font-medium text-foreground">{material.courseName}</span> · {material.moduleName}
              </p>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {material.fileSize !== '—' && <span>{material.fileSize}</span>}
                <span>{material.downloadCount} downloads</span>
              </div>
              <div className="flex gap-1">
                {material.type === 'link' ? (
                  <Button size="sm" variant="ghost" className="h-7 text-xs gap-1">
                    <ExternalLink className="h-3 w-3" /> Open
                  </Button>
                ) : (
                  <>
                    <Button size="sm" variant="ghost" className="h-7 text-xs gap-1"><Eye className="h-3 w-3" /> Preview</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-violet-600"><Download className="h-3 w-3" /> Download</Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
