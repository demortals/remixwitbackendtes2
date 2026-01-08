import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Package, MessageCircle, Truck, Clock, DollarSign, Users } from "lucide-react";

const Wholesale = () => {
  return (
    <Layout>
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-4"
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <Package className="h-10 w-10 text-primary" />
              <h1 className="text-4xl md:text-5xl font-bold">Wholesale</h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Interested in bulk orders? We've got you covered.
            </p>
          </motion.div>

          {/* Bulk Purchase Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card variant="glass" className="overflow-hidden">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl flex items-center justify-center gap-2">
                  <DollarSign className="h-6 w-6 text-primary" />
                  Bulk Purchases
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 text-center">
                <p className="text-lg text-muted-foreground">
                  If you would like to purchase bulk, please have funds ready and contact us.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4">
                  <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50">
                    <Package className="h-8 w-8 text-primary" />
                    <span className="font-medium">Large Orders</span>
                    <span className="text-sm text-muted-foreground">Bulk quantities available</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50">
                    <DollarSign className="h-8 w-8 text-primary" />
                    <span className="font-medium">Competitive Pricing</span>
                    <span className="text-sm text-muted-foreground">Special wholesale rates</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50">
                    <MessageCircle className="h-8 w-8 text-primary" />
                    <span className="font-medium">Direct Support</span>
                    <span className="text-sm text-muted-foreground">Personal assistance</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
                  <Button asChild size="lg">
                    <Link to="/wholesale/login" className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Sign In to Wholesale
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link to="/contact" className="flex items-center gap-2">
                      <MessageCircle className="h-5 w-5" />
                      Apply for Account
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Jobs Section - Coming Soon */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card variant="glass" className="overflow-hidden relative">
              <div className="absolute top-4 right-4">
                <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
                  <Clock className="h-3 w-3 mr-1" />
                  Coming Soon
                </Badge>
              </div>
              
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl flex items-center justify-center gap-2">
                  <Truck className="h-6 w-6 text-primary" />
                  Local Delivery Jobs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 text-center opacity-75">
                <p className="text-lg text-muted-foreground">
                  Want your order delivered locally? Soon you'll be able to connect with verified local drivers in your area.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                  <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50 border border-dashed border-border">
                    <Users className="h-8 w-8 text-muted-foreground" />
                    <span className="font-medium text-muted-foreground">Apply as a Driver</span>
                    <span className="text-sm text-muted-foreground">Earn money delivering locally</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50 border border-dashed border-border">
                    <Truck className="h-8 w-8 text-muted-foreground" />
                    <span className="font-medium text-muted-foreground">Get Local Delivery</span>
                    <span className="text-sm text-muted-foreground">Fast, discreet, local pickup</span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground italic">
                  This feature is currently in development. Check back soon!
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Back to Products */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center"
          >
            <Button asChild variant="outline">
              <Link to="/products">← Back to Products</Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Wholesale;
