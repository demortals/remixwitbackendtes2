import { motion } from 'framer-motion';
import { Shield, FileCheck, AlertTriangle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SourcingDisclaimerProps {
  labTestUrl?: string;
  sourcingInfo?: string;
}

export const SourcingDisclaimer = ({ labTestUrl, sourcingInfo }: SourcingDisclaimerProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-border rounded-xl overflow-hidden"
    >
      <div className="bg-muted/50 px-4 py-3 border-b border-border">
        <h3 className="font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Quality & Safety Information
        </h3>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Lab Test Results */}
        {labTestUrl && (
          <div className="flex items-start gap-3">
            <FileCheck className="h-5 w-5 text-green-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-sm">Lab Tested</p>
              <p className="text-sm text-muted-foreground mb-2">
                This product has been tested by an independent laboratory.
              </p>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <a href={labTestUrl} target="_blank" rel="noopener noreferrer">
                  <FileCheck className="h-4 w-4" />
                  View Lab Results (COA)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </div>
          </div>
        )}

        {/* Sourcing Information */}
        {sourcingInfo && (
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-primary mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-sm">Sourcing & Quality</p>
              <p className="text-sm text-muted-foreground">{sourcingInfo}</p>
            </div>
          </div>
        )}

        {/* Standard Disclaimer */}
        <div className="flex items-start gap-3 pt-3 border-t border-border">
          <AlertTriangle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div className="text-xs text-muted-foreground">
            <p className="mb-2">
              <strong>Sourced Disclaimer:</strong> All our products are sourced from licensed, 
              compliant hemp farms and manufacturers within the United States. We work exclusively 
              with suppliers who adhere to Good Manufacturing Practices (GMP) and provide 
              third-party lab testing for every batch.
            </p>
            <p>
              Products contain hemp-derived cannabinoids with less than 0.3% Delta-9 THC by dry weight, 
              compliant with the 2018 Farm Bill. Lab tests verify potency, purity, and absence of 
              harmful contaminants including pesticides, heavy metals, and residual solvents.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
