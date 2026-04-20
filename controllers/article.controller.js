const joi = require ('joi');

const Article = require("../model/article.model");

const postArticle = async ( req, res, next ) => {
    const articleSchema = joi.object({
    title: joi.string().required(),
    content: joi.string().required(),
});
    const {error,value} = articleSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message})
    }

    try {
    const {title,content,author} = value;
    const newArticle = new Article({
        title,
        content,
        author: req.user._id,
    });

    await newArticle.save();

    return res.status(201).json({
        message:"Article created successfully",
        data: newArticle
    })

      } 

   catch (error) {
    next (error);
     }

}

const getAllArticle = async (req, res, next) => {

    const { limit=10, page=1 } = req.query;
    const skip = (page - 1) * limit;

    try {

        const data = await Article.find()
        .sort ({createdAt : -1})
        .skip (skip) 
        .limit (limit)

        res.json(data);

        const article = await Article.find({})
        return res.status (200).json ({
            message : "Articles Fetched",
            data : article
        })
    } catch (error) {
        console.log(error);
        next (error);
        
    }
}

const getArticleById = async ( req, res, next) => {

    try {
        const article = await Article.findById (req.params.id)

        if (!article) {
           return res.status(404).json ({
            message : ` Article ${req.params.id} not found`
            })
        }

        return res.status (200).json ({
            message : 'Articles Found',
            data : article
        })

    } catch (error) {
        console.log(error);
        next (error)
    }

}

const updateArticleById = async (req, res, next) => {

    const articleSchema = joi.object({
        title: joi.string().min(5).required(),
        content: joi.string().min(20).required(),
        author: joi.string().optional(),
    });

    const { error, value } = articleSchema.validate(req.body);

    // Validate BEFORE hitting database
    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    try {
        const updatedArticle = await Article.findByIdAndUpdate(
            req.params.id,
            value, // use validated data
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedArticle) {
            return res.status(404).json({
                message: 'Article not found',
            });
        }

        return res.status(200).json({
            message: 'Article Updated',
            data: updatedArticle
        });

    } catch (error) {
        next(error);
    }
};

const deleteArticleById = async (req,res,next) => {

    try {
        const article = await Article.findByIdAndDelete (req.params.id);

        if(!article) {
            return res.status(404).json({
                message : 'Article not found'
            })
        }

        res.status(200).json({
            message : 'Article deleted'
        })
    } catch (error) {
        next()
    }
}

const getBySearch = async (req, res) => {

    const query =req.query.q

    try {
        const article = await Article.find ({
            $text : {$search : query}
        });

        res.json(article)
        res.status(200).json(article);
        
    } catch (error) {
        
    }
}

module.exports = {
    postArticle,
    getAllArticle,
    getArticleById,
    updateArticleById,
    deleteArticleById,
    getBySearch
}

