import { Router, Request, Response } from 'express';
import { prisma } from '../prisma.js';

const router = Router();

// GET /api/reviews - Get all reviews (with optional product filter)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { productId } = req.query;
    
    const where = productId ? { productId: productId as string } : {};
    
    const reviews = await prisma.review.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            image: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// GET /api/reviews/product/:productId - Get reviews for a specific product
router.get('/product/:productId', async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;

    const reviews = await prisma.review.findMany({
      where: { productId },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(reviews);
  } catch (error) {
    console.error('Get product reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch product reviews' });
  }
});

// GET /api/reviews/featured - Get featured reviews
router.get('/featured', async (req: Request, res: Response) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { featured: true },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            image: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(reviews);
  } catch (error) {
    console.error('Get featured reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch featured reviews' });
  }
});

// GET /api/reviews/:id - Get single review
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            image: true
          }
        }
      }
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.json(review);
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ message: 'Failed to fetch review' });
  }
});

// POST /api/reviews - Create new review
router.post('/', async (req: Request, res: Response) => {
  try {
    const { productId, rating, comment, initials, featured } = req.body;

    // Validation
    if (!rating) {
      return res.status(400).json({ message: 'Rating is required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        productId: productId || null,
        rating,
        comment: comment || '',
        initials: initials || 'Anonymous',
        featured: featured || false
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            image: true
          }
        }
      }
    });

    res.status(201).json(review);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Failed to create review' });
  }
});

// PUT /api/reviews/:id - Update review
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rating, comment, initials, featured, productId } = req.body;

    // Validate rating if provided
    if (rating !== undefined && (rating < 1 || rating > 5)) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Build update data
    const data: any = {};
    if (rating !== undefined) data.rating = rating;
    if (comment !== undefined) data.comment = comment;
    if (initials !== undefined) data.initials = initials;
    if (featured !== undefined) data.featured = featured;
    if (productId !== undefined) data.productId = productId;

    // Update review
    const review = await prisma.review.update({
      where: { id },
      data,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            image: true
          }
        }
      }
    });

    res.json(review);
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'Failed to update review' });
  }
});

// DELETE /api/reviews/:id - Delete review
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Delete review
    await prisma.review.delete({
      where: { id }
    });

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Failed to delete review' });
  }
});

export default router;